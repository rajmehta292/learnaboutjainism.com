# Project scripts

This folder contains small helpers that support the current website build, content review, and deployment checks. Run commands from the repository root unless a command says otherwise.

## Current helpers

The root command `npm run mobile:status` runs `refresh-mobile-status.mjs`. It writes `docs/mobile/LOCAL_STATUS.md` using local configuration and Git facts. Add `-- --apple` for a read-only App Store Connect status snapshot; it uses the local Developer-role key but never prints it or changes Apple data. Run `npm run mobile:feedback` to read TestFlight screenshot and crash-feedback summaries. By default the script does not save screenshots, crash logs, tester contact fields, or comments; it shows free-text comments after basic email and phone redaction. Add `-- --download-screenshots` only when visual inspection is useful; attachments go to the local app-data folder outside Git. Review output and put only privacy-safe summaries in the feedback log. The command `mobile:beta:check` is also read-only; this role cannot perform external group distribution.


| File | What it does | How it is used |
| --- | --- | --- |
| `generate-review-index.mjs` | Builds the public index of topics with a complete editorial review record. | Runs automatically before `npm run build`. |
| `audit-content.mjs` | Creates coverage, citation, review-queue, and writing-pattern reports for editors. | Run with `npm run content:audit` or `npm run content:voice-audit`. |
| `audit-static-site.mjs` | Checks links and expected files in the generated static website. | Run `npm run site:audit` after a production build. |
| `sync-reader-feedback.mjs` | Converts a submitted GitHub reader-feedback issue into the review CSV. | Runs from the repository's GitHub automation; it expects a GitHub event payload. |
| `apple-upload-build.mjs` | Uploads a locally downloaded, signed iOS IPA directly to App Store Connect. With no arguments it selects the already-uploaded build 4, checks its known hash, and stops because Apple already has it. For a new build, provide its version, build number, local IPA path, and SHA-256 hash. | Prints the selected build and hash, requires the owner to type `UPLOAD`, checks Apple's upload history for duplicates, and keeps the `.p8` on this computer. Example: `node .\scripts\apple-upload-build.mjs --version 1.0.0 --build 5 --ipa C:\path\LearnAboutJainism-1.0.0-build-5.ipa --sha256 <64-digit-hash>`. See the [iOS upload guide](../docs/MOBILE_STORE_RELEASE.md#ios-build-4-local-upload-to-testflight). |
| `distribute-ios-beta.mjs` | Read-only check for the current valid iOS build, external group assignment, beta review metadata, and reviewer details. | Run `npm run mobile:beta:check`; for the owner workflow, see [TestFlight owner steps](../docs/mobile/TESTFLIGHT_OWNER_STEPS.md). It never writes to Apple. |
| `read-testflight-feedback.mjs` | Reads TestFlight screenshot comments and crash-summary metadata without saving feedback artifacts or tester account fields by default. | Run `npm run mobile:feedback`; optionally add `-- --download-screenshots` to save image attachments outside Git. Review the output privately and add a name-free summary to `docs/mobile/FEEDBACK_LOG.md`. |

The root `package.json` is the command index. The [main README](../README.md) lists the commands most people need.

## Historical tools

Older content-generation and source-collection experiments are kept in [`archive/legacy-content-tools`](../archive/legacy-content-tools/). They are not part of the current build or editorial review workflow. Check the code, source, and rights notes before running or reusing one.
