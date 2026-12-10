# Service accounts, quotas, and keys

This is the project's central operations guide. It explains which outside services the website and mobile app use, where access belongs, how to check usage, and what to do before a quota or spending limit is reached. It is written for the project owner; it is not a billing portal and it does not store passwords or keys.

## Start here

From the repository root, run:

```sh
npm run services:audit
```

This prints the last checked status from [`config/service-operations.json`](../../config/service-operations.json). It does not contact providers, use Firecrawl credits, inspect `.env` files, or print credential values. A snapshot older than seven days is marked stale. To refresh a number, sign in to the provider's billing or usage page, then update the dated snapshot. Mark unknown values as unknown; do not guess.

The service ledger is a **shared account budget**, not a personal allowance for each app. Other repositories and Codemagic apps can use the same pool. A setting in this repository cannot stop another project from spending those shared credits.

## How the services connect

```mermaid
flowchart LR
  Dev[Project owner] --> GitHub[GitHub source and checks]
  GitHub --> Site[Cloudflare Pages website]
  Site --> DB[Cloudflare Pages Functions and D1]
  Dev --> CM[Manual Codemagic build]
  CM --> Expo[Expo EAS local build and signing credentials]
  CM --> Artifacts[IPA or Android AAB]
  Artifacts --> Apple[Owner uploads to App Store Connect]
  Artifacts --> Play[Owner uploads to Google Play]
  Research[Research work] --> Firecrawl[Firecrawl shared credit balance]
```

Firecrawl is an operator research tool in this environment; the live site and mobile app do not call it. Apple and Google are the stores. Expo manages build credentials and may run hosted builds. Codemagic supplies hosted Mac time for the configured local EAS build. GitHub Actions runs repository checks. Cloudflare hosts the public website, its server functions, and the reader database.

## Current provider snapshot — December 9, 2026

The same facts and dates are stored in the machine-readable [service ledger](../../config/service-operations.json). Refresh live account numbers before relying on them.

| Service | What it controls | Last checked | Remaining / current status | Control and next step |
| --- | --- | --- | --- | --- |
| GitHub Actions | Automated jobs for private repositories | Dec 9 | **$0 of $12** monthly included compute remains; allowance is exhausted. Payment due was $0. | Account Actions budget is $0 with usage blocked and alerts enabled. Wait for reset. `meht4` used $11.90 and this repository used $0.70, so the largest future savings must come from the separate `meht4` workflows. |
| Firecrawl | Web research/search/scrape tools | Dec 9 | **29 of 1,000 credits remain (2.9%)** for Dec 1–Jan 1. | Pause nonessential Firecrawl calls for the rest of this period. Use the regular web search tool for public facts. The connected Firecrawl account's usage is shared across its enabled tools and keys. |
| Codemagic | Hosted Mac minutes for iOS/Android candidates | Dec 9 | **0 of 500 minutes used**; free allowance currently untouched. | Stay on the personal free account. Workflows are manual-only and stop at 45 minutes each. The GitHub repository and Expo secret are not connected yet, so these builds cannot start. |
| Expo EAS | Hosted app builds and signing credentials | Dec 9 | The Expo notice reported **12 of 15 iOS builds used**, leaving 3. Android use was not checked for this snapshot. | Keep hosted builds off for routine work. Use EAS local-build mode on Codemagic after its account connection is approved. |
| Cloudflare | Website, server functions, D1, DNS | Dec 9 | **Live usage not checked**; the connected Cloudflare reader needs reauthentication. | Reconnect, inspect Billable Usage and configured alerts/limits. Do not set a blocking limit until its effect on the live site is understood. |
| Google Cloud OAuth | Website reader sign-in | Dec 9 | No usage snapshot checked. Only OpenID Connect identity scopes are requested. | Keep the client secret in Cloudflare Pages. Review the exact website origin and callback when sign-in URLs change. |
| Apple App Store Connect | iOS TestFlight and App Store distribution | Dec 9 | No monthly build-minute meter tracked here. | Keep the `.p8` upload key local. Uploads remain separate from the Codemagic build. |
| Google Play Console | Android testing and Play Store distribution | Dec 9 | No monthly build-minute meter tracked here. | Keep the service-account upload key local. Uploads remain separate from the Codemagic build. |
| npm package registry | JavaScript dependencies | Dec 9 | No project-specific package-registry token or usage meter is required. | Keep the lockfile committed. Do not create a publish token unless the project starts publishing packages. |

### Spending and quota rules by provider

#### GitHub Actions

The account-level $0 Actions budget with “stop usage when budget limit is reached” is the hard guard against paid overage. It does **not** save the included $12 allowance: private-repository jobs can use that shared pool before they stop. GitHub confirms that a reached budget with stop-usage enabled blocks additional metered use ([billing and budgets](https://docs.github.com/en/billing/how-tos/set-up-budgets)).

This repository now removes duplicate checks after merge, cancels outdated quality runs for the same pull request, caps job runtimes, and runs the production route check daily. Those changes only control this repository. The account usage showed that `meht4` is the primary source of Actions consumption, and it must be reviewed in that repository to improve the full account's monthly runway. Do not raise the Actions budget unless paid overage is an intentional choice.

#### Firecrawl

The current balance endpoint reported 29 of 1,000 plan credits. Firecrawl's published pricing says a basic scrape/crawl/map page costs 1 credit, search costs 2 credits per 10 results, and interactive browser time costs 2 credits per minute. Its free allowance is monthly and stops at the limit; paid accounts have separate pay-as-you-go controls ([pricing and credit rates](https://www.firecrawl.dev/pricing), [billing reference](https://github.com/firecrawl/firecrawl-docs/blob/main/billing.mdx)).

For this month, reserve the remaining credits by avoiding optional searches, repeated scrapes, and broad crawls. For future research-agent jobs, set `maxCredits` before starting the job; this caps that one job, not the whole account. Use a small page/result limit and reuse the first useful result. Check the team's [billing and usage page](https://www.firecrawl.dev/app/settings?tab=billing) before starting expensive research. A free monthly balance and a paid auto-recharge limit are different controls; confirm the current plan before assuming a hard dollar cap.

#### Codemagic and Expo

Codemagic's personal free account currently includes 500 macOS M2 minutes per month and does not include that allowance for Teams. Paid macOS M2 minutes cost extra if billing is enabled ([Codemagic pricing](https://docs.codemagic.io/billing/pricing/)). All iOS and Android jobs and other apps on the same personal account share the minutes. This repository's two manual workflows cap each run at 45 minutes.

Expo Free accounts stop hosted builds when the monthly allowance is used; local builds are an alternative ([Expo billing FAQ](https://docs.expo.dev/billing/faq/), [local builds](https://docs.expo.dev/build-reference/local-builds/)). The EAS signing credentials are separate from store-upload credentials. For Codemagic, use a dedicated Expo robot with only the Developer role needed on `@djmehta-team`; Expo warns that anyone holding a token can act within the account access granted to its user ([Expo programmatic access](https://docs.expo.dev/accounts/programmatic-access/)). Keep that token in Codemagic's encrypted `EXPO_TOKEN` secret, never in Git, chat, or a public environment variable.

The repository connection and token transfer are still pending the owner's action-time approval. Do not start a Codemagic build until the application is connected and the secret is configured. The Apple `.p8` and Google Play upload key are not needed by these build recipes and stay on the owner's computer.

#### Cloudflare and D1

Cloudflare's current account connection needs reauthentication, so live spend and current bindings were not read. After reconnecting, check the account's [billable usage](https://dash.cloudflare.com/?to=/:account/billing/overview) and any budget alerts. Cloudflare says budget alerts are informational and do not stop use; Workers and Durable Objects spending limits can block supported work and affect every project using that account-level product ([spending limits](https://developers.cloudflare.com/billing/manage/spend-management/), [budget alerts](https://developers.cloudflare.com/billing/manage/budget-alerts/)). These controls are not interchangeable.

This project uses Pages Functions and D1, with environment settings held in Cloudflare rather than this repository. The D1 Free plan also has daily row read/write limits; exceeding them can make database queries fail until the limit resets ([D1 pricing and limits](https://developers.cloudflare.com/d1/platform/pricing/)). Check database usage and indexes as well as dollar spend. Do not run schema changes as part of a routine quota check.

## Credential map

| Credential or access | Correct storage | What it can do | Current handling |
| --- | --- | --- | --- |
| `GITHUB_TOKEN` | Automatically supplied to each GitHub Actions job | Only the permissions granted to that workflow | No personal GitHub token is needed by current workflows. Keep workflow permissions minimal. |
| Expo `EXPO_TOKEN` | Encrypted Codemagic secret group `expo-build-auth` | Lets EAS retrieve project metadata and Expo-managed signing credentials available to that Expo user | Not configured yet. Use a dedicated Developer-role robot when setting up. |
| `GOOGLE_CLIENT_SECRET` | Cloudflare Pages secret for Preview and Production | Allows the website's server functions to exchange Google sign-in codes | Documented as a Pages secret; live presence was not checked. |
| `GOOGLE_CLIENT_ID` and `GOOGLE_REDIRECT_URI` | Cloudflare Pages variables | Identify the website's Google OAuth client and callback | Values stay in the provider dashboard. The website only requests `openid`, `email`, and `profile`. |
| `LIBRARIAN_EMAILS` | Cloudflare Pages variable | Limits who can use librarian tools; contains personal email addresses | Never copy its value into Git or public docs. |
| `ACCESS_TEAM_DOMAIN` and `ACCESS_API_AUD` | Cloudflare Pages variables | Validate the editor's Cloudflare Access identity | Not a Wrangler token in the repository. Confirm Preview and Production separately. |
| `LIBRARY_DB` | Cloudflare Pages D1 binding | Connects server functions to the selected database | Confirm Preview and Production bind to their intended, separate databases. |
| App Store Connect `.p8` | Owner's OS-protected local AppleKeys folder | Signs API requests for Apple uploads; team-level key | Kept outside the repository and Codemagic. |
| Google Play service-account JSON | Owner's OS-protected local storage | Allows a configured uploader to send an Android build to Play | Keep outside the repository, Expo, and Codemagic. |
| Firecrawl integration credential | The connected Firecrawl tool integration | Uses the connected Firecrawl team's shared credits | Not used by the app and not stored in the repository. |

Never put credentials in `.env` files that are shared or committed, in `EXPO_PUBLIC_*` variables, in screenshots, or in logs. Next.js publishes `NEXT_PUBLIC_*` values inside browser code; treat those as public, not secret ([Next.js environment-variable guidance](https://nextjs.org/docs/app/guides/environment-variables)). The repository ignores `.env*`, but ignoring a file is not a substitute for keeping its values out of chat and Git history.

## Monthly and release routine

1. Run `npm run services:audit`. If any snapshot is older than seven days, refresh that provider's status before relying on it.
2. Check GitHub Actions, Firecrawl, Codemagic, Expo, and Cloudflare billing/usage pages. Update the dated values in `config/service-operations.json` only; never paste secret values there.
3. Keep at least 25% of each monthly allowance reserved for release-critical work. At 25% remaining, stop optional jobs. At 10% remaining, pause nonessential usage. At zero, wait for reset unless the owner deliberately chooses a paid plan.
4. Before a mobile build, batch the changes, verify the app locally, inspect the current Codemagic balance, and run one manual candidate build. Do not use builds as a substitute for normal screen iteration.
5. Before a website release, review Cloudflare D1 reads/writes, schema changes, live deployment, and any account-level spend controls. The public route check uses GitHub Actions; it is not a Cloudflare billing monitor.
6. Once a month, review which repository or app consumed the most usage. Use each provider's per-project or per-job breakdown before changing any other project's workflow.
7. If a key may have leaked, revoke it at its provider, create the replacement in the provider's protected secret store, and update the ledger to show the new key is present without recording its value.

## What this system does not do

- It does not automatically query every provider's billing API. Some providers offer no safe, read-only quota endpoint for this account, and Cloudflare currently needs reauthentication.
- It does not allocate a separate slice of an account's shared allowance to each repository.
- It does not change payment methods, plans, quotas, or cloud access. Blocking controls can interrupt the live app, so the owner must review their effects before enabling them.
- It does not store credentials or submit app-store releases.

The on-demand audit is deliberately local and free: it gives one place to see the last checked facts without starting CI, consuming Firecrawl credits, or transmitting credentials. A live cross-provider dashboard can be added only when each provider has a suitably scoped usage API and read-only credentials are approved.

## Provider pages

- [GitHub Actions usage and billing](https://github.com/settings/billing/usage)
- [Firecrawl billing and usage](https://www.firecrawl.dev/app/settings?tab=billing)
- [Codemagic personal billing](https://codemagic.io/billing/user)
- [Expo EAS billing](https://expo.dev/accounts/djmehta-team/settings/billing)
- [Cloudflare dashboard](https://dash.cloudflare.com/) — select the account, then open **Billing → Billable Usage**.
- [Google Cloud OAuth credentials](https://console.cloud.google.com/apis/credentials)
- [App Store Connect](https://appstoreconnect.apple.com/)
- [Google Play Console](https://play.google.com/console/)
