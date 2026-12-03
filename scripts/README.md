# Project scripts

This folder contains small helpers that support the current website build, content review, and deployment checks. Run commands from the repository root unless a command says otherwise.

## Current helpers

| File | What it does | How it is used |
| --- | --- | --- |
| `generate-review-index.mjs` | Builds the public index of topics with a complete editorial review record. | Runs automatically before `npm run build`. |
| `audit-content.mjs` | Creates coverage, citation, review-queue, and writing-pattern reports for editors. | Run with `npm run content:audit` or `npm run content:voice-audit`. |
| `audit-static-site.mjs` | Checks links and expected files in the generated static website. | Run `npm run site:audit` after a production build. |
| `sync-reader-feedback.mjs` | Converts a submitted GitHub reader-feedback issue into the review CSV. | Runs from the repository's GitHub automation; it expects a GitHub event payload. |
| `apple-upload-build.mjs` | One-time uploader for signed iOS build 4. The build was sent directly to App Store Connect; Apple reports upload **COMPLETE** and build **VALID**. External TestFlight review is **Waiting for Review**. | Do not rerun for build 4. The script verifies the file hash, confirms before upload, and checks Apple's upload history to stop duplicates. The `.p8` remains local. See the [iOS upload guide](../docs/MOBILE_STORE_RELEASE.md#ios-build-4-local-upload-to-testflight). |

The root `package.json` is the command index. The [main README](../README.md) lists the commands most people need.

## Historical tools

Older content-generation and source-collection experiments are kept in [`archive/legacy-content-tools`](../archive/legacy-content-tools/). They are not part of the current build or editorial review workflow. Check the code, source, and rights notes before running or reusing one.
