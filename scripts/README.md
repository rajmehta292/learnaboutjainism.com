# Project scripts

This folder contains helpers for the website, content review, and mobile release. Run commands from the repository root unless a command says otherwise.

## Mobile release helpers

| Command or file | What it does | Important notes |
| --- | --- | --- |
| `npm run mobile:status` | Refreshes the local status note from repository and configuration facts. | `npm run mobile:status -- --apple` also reads App Store Connect. It is read-only and does not print the private key. |
| `npm run mobile:feedback` | Reads TestFlight screenshot and crash-feedback summaries. | It avoids saving screenshots, crash logs, tester contact fields, or raw comments by default. Use `-- --download-screenshots` only when needed for visual review; files are saved outside Git. Put only privacy-safe findings in `docs/mobile/FEEDBACK_LOG.md`. |
| `npm run mobile:beta:check` | Checks the valid iOS build, external group assignment, beta review state, and reviewer details. | Read-only. The stored Developer-role key cannot assign external testers or submit external beta review; an eligible App Store Connect role must do that. |
| `apple-upload-build.mjs` | Uploads a locally downloaded signed iOS IPA directly to Apple. | Do not run it without arguments: that selects the older build 4 IPA. For a new build, provide `--version`, `--build`, `--ipa`, and `--sha256`; the script checks for duplicate uploads and requires the owner to type `UPLOAD`. It reads the `.p8` key from the local app-data folder, outside Git. See the [iOS upload guide](../docs/MOBILE_STORE_RELEASE.md). |
| `distribute-ios-beta.mjs` | Implements the read-only `mobile:beta:check` status check. | It never changes Apple distribution settings. |
| `read-testflight-feedback.mjs` | Implements the read-only `mobile:feedback` command. | Review output privately before documenting a finding. |
| `refresh-mobile-status.mjs` | Implements the `mobile:status` command. | The generated `docs/mobile/LOCAL_STATUS.md` is a convenience snapshot, not a source of credentials. |

Apple signing files and the App Store Connect API key are stored outside this repository. Never copy them into Git, email, chat, or a public issue.

## Service account audit

Run `npm run services:audit` to print the latest checked provider usage and credential-location snapshot. The command reads only `config/service-operations.json`; it makes no network calls, does not inspect environment variables, and cannot consume provider credits.

## Website and content helpers

| File | What it does | How it is used |
| --- | --- | --- |
| `generate-review-index.mjs` | Builds the public index of topics with a complete editorial review record. | Runs automatically before `npm run build`. |
| `audit-content.mjs` | Creates coverage, citation, review-queue, and writing-pattern reports for editors. | Run with `npm run content:audit` or `npm run content:voice-audit`. |
| `audit-static-site.mjs` | Checks links and expected files in the generated static website. | Run `npm run site:audit` after a production build. |
| `sync-reader-feedback.mjs` | Converts a submitted GitHub reader-feedback issue into the review CSV. | Runs from the repository's GitHub automation; it expects a GitHub event payload. |

The root `package.json` is the command index. The [main README](../README.md) lists commands most people need.

## Historical tools

Older content-generation and source-collection experiments are kept in [`archive/legacy-content-tools`](../archive/legacy-content-tools/). They are not part of the current build or editorial review workflow. Check the code, source, and rights notes before running or reusing one.
