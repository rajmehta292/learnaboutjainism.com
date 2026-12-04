# Google sign-in and reader accounts

Reader accounts run through Cloudflare Pages Functions and the existing **LIBRARY_DB** D1 binding. The Next.js pages remain static. The first successful Google sign-in creates a reader account; no password is stored by this site.

## Google OAuth client

Create an OAuth 2.0 client in Google Cloud Console:

1. Configure the OAuth consent screen with the site name and a support contact.
   - Privacy policy URL: https://learnaboutjainism.com/en/privacy
2. Create a **Web application** OAuth client.
3. Add this authorized JavaScript origin:
   - https://learnaboutjainism.com
4. Add these authorized redirect URIs:
   - https://learnaboutjainism.com/api/auth/google/callback
5. Use the OpenID Connect scopes **openid**, **email**, and **profile**. The site does not request access to other Google services.

Preview sign-in is optional. If Google accepts the preview hostname for your OAuth client, you can also add its origin and callback URI. Google may require verified domains; if it rejects the pages.dev hostname, leave Preview sign-in disabled and use the production domain for the first account sign-in.

If Google keeps the app in testing mode, only test users you add in the consent screen can sign in. Publish the consent app when it is ready for public account creation.

## Cloudflare Pages settings

In **Workers & Pages → learnaboutjainism → Settings → Variables and Secrets**, set these in both Preview and Production environments:

| Name | Type | Preview value | Production value |
| --- | --- | --- | --- |
| GOOGLE_CLIENT_ID | Variable | OAuth client ID, if preview is enabled | OAuth client ID |
| GOOGLE_CLIENT_SECRET | Secret | OAuth client secret, if preview is enabled | OAuth client secret |
| GOOGLE_REDIRECT_URI | Variable | Preview callback URI, if enabled | https://learnaboutjainism.com/api/auth/google/callback |
| LIBRARIAN_EMAILS | Variable | Comma-separated approved librarian email addresses | Comma-separated approved librarian email addresses |

Keep the existing **LIBRARY_DB** binding in each environment. The project already has separate preview and production D1 databases under that binding.

The reader account migration is **functions/migrations/0002_reader_accounts.sql**. It has been applied to the current Preview and Production D1 databases. Apply the required schema to a new environment's D1 database before enabling OAuth, after confirming the target database and its existing tables. The separate preference table migration is **functions/migrations/0003_reader_preferences.sql**; its live status differs between Preview and Production as described below. Because neither live database currently has a migration-history table, follow the reconciliation guidance before using Wrangler's migration runner. After changing Pages bindings or variables, redeploy the relevant branch so the Functions receive them.

Do not point Preview at the production callback URI: the login state cookie is host-only and must return to the same hostname that started sign-in. For a temporary deployment URL, register that exact URL and callback URI in a separate Google OAuth client if Google accepts it. Otherwise, leave Preview login unconfigured.

## Librarian access

Every successful Google sign-in receives a reader account. Only emails listed in **LIBRARIAN_EMAILS** receive librarian access to the review and editing workspace. Use a comma-separated list to approve a team. The list is checked on each request, so removing an address revokes Google-based librarian access without changing the account.

The existing Cloudflare Access editor flow remains available as a second sign-in method.

## Sign-in provider timeouts and errors

The server gives each Google token or signing-key request and each Cloudflare Access signing-key request up to five seconds. A timeout, failed provider response, or unusable signing-key response is handled with a generic message; upstream response details are not shown to readers or librarians. If Google sign-in fails, the temporary sign-in cookie is cleared and the person can start a new sign-in. The app does not retry an authorization-code exchange automatically because Google may already have consumed that one-time code before a network timeout. If Access signing keys are temporarily unavailable, the editor API returns a generic temporary-unavailable response; an invalid or expired Access token remains an authentication failure.

## Reader data

Accounts can save topics, mark them complete, see recently opened topics, and save private notes on topic pages. Account APIs require the signed-in session and scope every database read and write to that account. Notes are plain text, limited to 20,000 characters, and rendered as text. Deleting an account removes its sessions, reading history, saved topics, and notes.

Sessions use random, database-backed tokens in **Secure**, **HttpOnly**, **SameSite=Lax**, host-only cookies. The database stores a SHA-256 hash of the session token, not the token itself. Sessions expire after 30 days; signing out revokes the current session.

## Account dashboard loading and database migration

The dashboard shows the newest 12 items in each section when it opens: reading activity, completed topics, saved topics, and note previews. Each section has its own **Load more** button, so choosing older reading activity does not fetch older notes or saved topics. The counts show the total number of matching items, not just the items currently displayed. Note previews contain at most 240 characters; opening a topic is still required to read or edit its full private note.

The dashboard API authenticates once, then fetches the four totals and four first pages in one D1 batch. Additional pages use a fixed 12-row keyset page with the latest timestamp and topic ID as a stable cursor. Page size and sort columns are selected by server code, never supplied as SQL by the browser. Every statement is scoped to the signed-in user's ID and to IDs in the current topic catalog. Old account rows for topics removed from the catalog are not counted or returned, but this change does not delete or rewrite those rows.

The indexes for these ordered pages are in **functions/migrations/0004_reader_dashboard_pagination.sql**. This migration creates indexes only; it does not modify account rows. The repository has no Wrangler configuration because the D1 database is attached through Cloudflare Pages settings. A December 3, 2026 schema check recorded in [the account-preferences guide](mobile/ACCOUNT_PREFERENCES.md) found that neither live D1 database had a `d1_migrations` history table; the preview database had the preferences table from migration 0003 applied manually, while Production did not. Do not run a generic migration apply command until that manually created schema has been reconciled with a migration baseline. A generic apply could replay unrelated earlier migrations and create a migration ledger that does not accurately describe how the databases were built.

Before any database change, confirm the exact target D1 database name in Cloudflare Pages and inspect its current tables and indexes. Once the existing schema and migration history are reconciled, apply migrations through the agreed release process. If the release owner chooses to apply only this reviewed index change directly while the ledger remains unresolved, Wrangler can run the single SQL file against the explicitly named database:

```powershell
npx wrangler d1 execute <PREVIEW_DATABASE_NAME> --remote --cwd functions --file migrations/0004_reader_dashboard_pagination.sql
```

This direct command does not add an entry to `d1_migrations`; record it in the release log and reconcile the ledger before using the migration runner later. Use the confirmed Preview database name first if performing a Preview rollout, and use the confirmed Production name only for a separately approved Production rollout. Do not substitute the binding label **LIBRARY_DB** for a database name unless Cloudflare confirms that is also its actual database name. Review the target and SQL file before executing. Keep Preview and Production as separate operations. No D1 command or deployment was run for this cycle. The matching database indexes must be in place before deploying the new API code. If deployment is rolled back, the added/replaced indexes do not change account records and remain compatible with the previous dashboard query.

The current branch also includes website reading-path preferences from migration 0003. Production was recorded as missing that table in the December 3, 2026 check, so a Production deployment that includes those preference endpoints requires the separately reviewed 0003 table change first. Follow the account-preferences guide and do not infer that a migration file has run from its presence in Git.

The pagination query shape was checked against the repository migrations using SQLite's query planner. The ordered page queries select the matching composite indexes; catalog-bounded totals use each table's `(user_id, topic_id)` primary-key index, with the completed count using its completion index. This local check does not apply or verify a migration against either Cloudflare database.

## References

- [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)
- [Google OAuth 2.0 for web server applications](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Cloudflare Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)
- [Cloudflare Pages Functions bindings](https://developers.cloudflare.com/pages/functions/bindings/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [Cloudflare D1 Wrangler migration commands](https://developers.cloudflare.com/d1/wrangler-commands/)
- [Cloudflare D1 JSON query functions](https://developers.cloudflare.com/d1/sql-api/query-json/)
- [Cloudflare D1 query-plan guidance](https://developers.cloudflare.com/d1/observability/find-expensive-queries/)
