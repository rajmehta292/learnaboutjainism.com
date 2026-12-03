# Keeping app and release information current

There is no safe universal “sync everything” credential. Apple, Google, Expo, Cloudflare, GitHub, website feedback, and TestFlight each hold different facts and permissions. This guide is the repeatable refresh process; it avoids broad API keys and keeps personal data out of Git.

## Generate the local status snapshot

Run `npm run mobile:status` from the repository root for a local snapshot. It checks source-level reminder, journal, and website preference indicators and labels them as source, not proof that a binary or the live website contains them. Add `-- --apple` to read selected iOS build, group, and beta-review state with the existing local Developer-role key; it is read-only and never prints the key. Add `-- --eas` to read the latest iOS and Android build records with the signed-in EAS CLI, or combine both as `npm run mobile:status -- --apple --eas`. The EAS check discards short-lived signed artifact and log URLs and stores only build status, version, build number, SDK, update time, and source commit. Neither provider check creates or submits builds. Cloudflare/D1 deployment and migration history still require a separate live check; the local status command must not infer that a migration file has run in production. For Cloudflare, a read-only account check on December 3, 2026 found `learnaboutjainism.com` on the Free Website plan, the Pages project `learnaboutjainism`, and zero Logpush jobs. The account permission did not expose the Logs retention-flag endpoint. Cloudflare's current docs state that Pages Function logs are live-only and not stored, while the separate HTTP request analytics dataset retains at least 31 days on Free domains and is sampled. Recheck the exact account plan, dataset, and retention when forms are prepared. Google Play and website feedback still require their own checks.

### Cloudflare account-personalization check (December 3, 2026)

The Pages project uses separate `jainism-editorial-production` and `jainism-editorial-preview` databases. Both had reader-account tables; neither had `reader_preferences` or a `d1_migrations` history table. The table from `functions/migrations/0003_reader_preferences.sql` was applied only to preview and read back at 13:08 UTC. Production remains unchanged. Preview has no Google OAuth variables, so sign-in and end-to-end account testing are not available there. Fourteen route tests pass locally using synthetic reader/database data. The source feature and privacy copy are not deployed to production.

The connected Cloudflare identity was the account's Super Administrator. No API key was created or stored for this check. Cloudflare's D1 migrations documentation says the migration tool tracks applied files in `d1_migrations`; because the existing databases have no such ledger and the repository has no Wrangler config, do not run a general migration command against production until manually applied 0001/0002 changes have been reconciled. The preview change used only the idempotent `CREATE TABLE IF NOT EXISTS` statement; it is not recorded as an applied migration. References: [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/), [D1 Wrangler commands](https://developers.cloudflare.com/d1/wrangler-commands/), and the [account-preferences runbook](ACCOUNT_PREFERENCES.md).
## At each release or store review

1. **Source control:** check `git status`, active branch, recent commits, and the current app version/build number.
2. **Code:** review app config, native permissions, installed dependencies, privacy-policy page, and website account data changes. Confirm no feature was added that changes data collection or sharing.
3. **Apple:** inspect build processing, TestFlight review and group availability, beta notes, current App Store version, screenshots, updated age-rating questionnaire, privacy answers, content rights, territories, and any China-specific declarations.
4. **Google:** inspect app bundle state, target API requirements, testing track and tester-count gate, listing screenshots, age rating, Data safety, content rights, and trader contact disclosure.
5. **Expo:** run `npm run mobile:status -- --eas` and confirm project link, latest build per platform, source commit, and build logs. Credential expiry is not included in the snapshot and must be checked in Expo when rotating signing. Never put credential values in notes or Git.
6. **Cloudflare/site:** verify the current Pages deployment and feedback route; distinguish ephemeral Pages Function log streams from retained sampled HTTP request analytics and review any configured Logpush destination. Do not interpret zero Logpush jobs as zero provider analytics.
7. **Feedback:** review TestFlight feedback and the website feedback issue/review queue; summarize without names or emails.
8. **Content:** run `npm run content:audit` and `npm run content:voice-audit`. Treat flags as a human editing queue, not proof of an error. Update [the content editorial playbook](../CONTENT_EDITORIAL_PLAYBOOK.md) with dated counts and carry release-blocking content work into the product backlog.
9. **Update docs:** change the dated status in [the Apple audit](APPLE_RELEASE_AUDIT.md), [feedback log](FEEDBACK_LOG.md), [product backlog](PRODUCT_BACKLOG.csv), [quality review](QUALITY_REVIEW.md), and [release tracker](RELEASE_TRACKER.csv). Mark unknown as “not verified,” never as complete.
10. **Verify:** run lint/typecheck/build or site audit appropriate to the code change; record exact command, date, result, and untested device classes.
11. **Database:** before a Pages release that changes reader records, check the production D1 migration history, apply only the numbered migration needed, and confirm account deletion covers every new user table. Record migration and deployment separately.

## Access and secrets

- Sign in through the account owner's browser session when needed. Do not request or record passwords or one-time codes.
- Use a narrowly scoped API credential only when the relevant service offers it and the task truly needs it. A Team App Store Connect key can affect all apps in the team even if a local script targets one app.
- Store credentials in OS-protected storage, service credential vaults, or approved secret managers, never in `.env` files committed to Git.
- Do not publish tester emails, App Review phone details, private feedback screenshots, account identifiers beyond public app IDs, private journal content, or access tokens.
- A status screenshot is evidence for that moment, not a promise that an external review is complete.

## TestFlight feedback refresh

Run `npm run mobile:feedback` to read screenshot feedback and crash-report summaries from Apple using the existing local Developer-role key. Apple permits that role to read TestFlight feedback. By default the command does not save screenshots or crash logs, display account contact fields, or write comments to files. Free-text comments are shown after basic email and phone redaction. If visual inspection is needed, `npm run mobile:feedback -- --download-screenshots` saves screenshot attachments in `%LOCALAPPDATA%\LearnAboutJainism\TestFlightFeedback`, outside Git. Read the output carefully, then add only a privacy-safe, name-free summary to [the feedback log](FEEDBACK_LOG.md) and [the backlog](PRODUCT_BACKLOG.csv). Do not copy raw screenshots, contact details, or crash logs into Git.

## Automation boundary

The local snapshot now refreshes Apple build/TestFlight state and EAS build state when requested. It does not read Google Play, Cloudflare deployment/D1 state, signing credential expiry, tester feedback, screenshots, or legal forms. Automate more only when each service offers an appropriate read-only or narrowly scoped credential; keep App Store/Play legal forms and privacy declarations owner-reviewed. Any dashboard reader should store tokens outside Git, log only status fields, and never submit, publish, or alter legal answers automatically.
