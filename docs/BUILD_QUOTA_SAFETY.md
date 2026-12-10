# Monthly build limits and safe use

This guide explains which services spend build time, how this repository avoids automatic build runs, and how to make the monthly allowances last across your projects.

For Firecrawl, Cloudflare, Apple, Google, credential boundaries, the dated provider snapshot, and the repeatable audit command, see [service management](operations/SERVICE_MANAGEMENT.md). Run `npm run services:audit` from the repository root to review the last checked account snapshot without contacting providers or using credits.

## The three separate allowances

| Service | What it is used for | Account information checked |
| --- | --- | --- |
| Codemagic | Hosted Mac time for the iOS build | The signed-in personal account showed **0 of 500 free macOS minutes used** on December 9, 2026. Paid billing is not enabled. Codemagic says free minutes reset on the first day of each month and apply to personal accounts, not Teams; apps under that account share the allowance. |
| Expo EAS Build | Expo-hosted iOS and Android build jobs | The Expo email you received reported **12 of 15 iOS builds used**. Expo's Free plan gives up to 15 iOS and 15 Android builds each month. The free allowance stops at its limit; it does not create an overage charge. |
| GitHub Actions | Automated checks for private repositories | The signed-in `rajmehta292` account is on GitHub Free. Its **$12 monthly compute allowance is fully used** for December, with 22 days left until reset. The **$0 Actions budget with usage blocked** prevents paid overage, and included-usage alerts are on. All private repositories share the same allowance. |

These are separate meters. Codemagic minutes do not restore Expo build jobs or GitHub compute. The Expo and Codemagic free allowances are account-level; GitHub included runner minutes and its $0 Actions budget apply across eligible repositories in the `rajmehta292` account. None of these services can promise a particular project's share of the monthly free pool unless every project under the account follows the same manual-build and low-frequency workflow rules.

### GitHub account snapshot — December 9, 2026

The account's GitHub Billing page showed **$12 of $12 included compute used**, with the allowance resetting in 22 days. GitHub showed **$12.88 gross Actions usage**, fully offset by **$12.88 in included-use discounts**, so the payment due is **$0**. The account-wide Actions budget is also set to **$0 with usage blocked**. With this protection in place, hosted Actions cannot continue after included compute is exhausted unless the owner changes the budget or plan; the existing private-repository workflows are therefore expected to remain blocked until the reset.

The top repository usage for December was `meht4` at **$11.90**, followed by `learnaboutjainism.com` at **$0.70**. Other listed repositories together contributed less than $0.30. This means most account-wide Actions use comes from outside this repository. The `meht4` project has multiple independent build and validation workflows; this repository cannot throttle those runs. Keep its usage in view when planning work across the GitHub account.

## What this repository now does

- `codemagic.yaml` defines separate iOS and Android candidate workflows on Codemagic's free `mac_mini_m2` runner. Each has a **45-minute maximum** and no automatic push, pull-request, tag, or schedule trigger. Start a workflow manually only when a device/store candidate is ready.
- Both Codemagic workflows run EAS in local-build mode. Expo's build servers do not compile the apps, so these routes are intended to preserve both Expo-hosted platform build allowances. The free Codemagic Mac minutes are shared by the iOS and Android jobs, as well as every other app under that personal account.
- The iOS workflow returns a signed `.ipa`; the Android workflow returns a signed `.aab`. Neither uploads to Apple, TestFlight, or Google Play. Download each artifact promptly and follow the appropriate store upload steps after checking its identity.
- The `.p8` App Store Connect upload key and Google Play service-account upload key are not referenced by these workflows and must remain outside Git and Codemagic.
- The `npm run mobile:build:*` commands now stop before starting an Expo-hosted build. Only add `-- --allow-expo-hosted` when you deliberately choose to spend an Expo build after checking the billing page. Running `eas build` directly bypasses this repository guard, so use the documented npm command or the manual Codemagic workflow.
- GitHub quality checks run for pull requests or by manual request. New commits cancel outdated quality runs for the same pull request. The production route check runs once each day (or manually), not every six hours or on every pull request. Every job has a time limit. Because GitHub's included compute is currently exhausted, these checks will not run on hosted GitHub runners again until the account reset unless the owner changes the budget or plan.

## Required one-time setup before the first Codemagic build

The repository configuration is ready, but the Codemagic account currently has no application connected. Do not start a build until the following setup is complete:

1. Connect only the GitHub repository `rajmehta292/learnaboutjainism.com` to Codemagic; do not grant access to all repositories. The YAML has no automatic build triggers, so a connected repository will not start builds on pushes, pull requests, tags, or a schedule.
2. In the Expo account that owns this app (`@djmehta-team`), create a dedicated robot user and give it the **Developer** role on this Expo account only. Do not use a personal Expo token with access to every account. This is account-level access: the robot may reach other projects that belong to `@djmehta-team`, so do not give it access to unrelated Expo accounts or projects.
3. Create an access token for that robot. Store it as a **Secret** application-level variable named `EXPO_TOKEN` in the Codemagic group `expo-build-auth`. Do not put the token in chat, a checked-in file, or an ordinary non-secret variable.
4. Keep Codemagic on the **Personal Account** free plan. Paid billing is currently disabled. Do not enable billing if the goal is to avoid overage: Codemagic lists additional macOS M2 usage at **$0.095 per minute** after the 500 free minutes.
5. Start the workflow manually only for a build intended for device testing. Repeated failed or exploratory builds still spend Codemagic minutes.

The Expo token lets EAS authenticate to the linked Expo project and fetch the Expo-managed signing certificate and provisioning profile for the build. Those signing credentials are present on Codemagic's temporary Mac build machine while the app is being signed. Codemagic says secret variables are encrypted, hidden in the UI and logs, and made available to the build machine only while it runs; the machine is destroyed when the build ends. The robot should have the Developer role on `@djmehta-team` only. That role is account-level access and may cover other projects in that Expo account.

The Apple `.p8` is a separate credential used by the local uploader to send an already-signed IPA to Apple. The Google Play service-account key is a separate upload credential for Google Play. Neither Codemagic workflow needs either upload key or uploads to a store; keep both keys outside Codemagic and Git.

## Make the free pools last across projects

- Use builds only for a real device, signing, or store-candidate check. Use local development for everyday code changes.
- Keep Codemagic workflows across the personal account manual-only. The free allowance is **500 macOS minutes for the whole personal account**. Each run in this repository can use at most 45 minutes; other connected apps share the same pool. With billing disabled, builds stop when the free pool is exhausted and resume when it resets; do not enable billing to bypass the cap.
- Keep Expo-hosted builds behind the opt-in command. Expo's free tier allows 15 iOS and 15 Android builds monthly for the account; once the free allowance is used, hosted builds wait for the next month unless the owner changes plans.
- Keep scheduled GitHub workflows rare and short. GitHub's $0 account Actions budget blocks metered overage, while included minutes can still be consumed by all private repositories. If the included pool runs out, private-repository Actions may stop until reset or a billing change.
- Apply the same policy to every other Codemagic app, Expo project, and private GitHub repository. These account-wide pools are shared; this repository cannot automatically limit consumption by other projects.

## How to intentionally spend an Expo build

```sh
npm run mobile:build:ios -- --allow-expo-hosted
npm run mobile:build:android -- --allow-expo-hosted
npm run mobile:build:preview -- --allow-expo-hosted
```

The final option is a deliberate opt-in. Check the EAS billing page first. A preview build for both platforms can consume one allowance from each platform. The normal iOS route is the manual Codemagic workflow.

## Monthly routine

1. Before starting a build, check [Codemagic billing](https://codemagic.io/billing/user), Expo's EAS billing page, and [GitHub Billing](https://github.com/settings/billing/usage).
2. Use Expo Go and local development for ordinary screen and copy iteration where possible. Reserve native release builds for device checks, signing changes, native permission changes, or a coordinated TestFlight candidate.
3. Batch fixes before running the Codemagic workflow. Its cap is 45 minutes per run; 500 account minutes would cover at most eleven full-length runs if no other Codemagic project used any minutes.
4. Keep each project's hosted build workflow manual-only. One repository cannot enforce a monthly limit for all the other repositories in your accounts.
5. Leave the GitHub Actions budget at $0 with usage blocked unless you intentionally decide to allow paid Actions overage. It blocks paid use after the included allowance runs out; it does not preserve that allowance or distribute it evenly among repositories.

## Source references

- [Codemagic Free plan and monthly minutes](https://docs.codemagic.io/billing/pricing/)
- [Codemagic Xcode 27.1 build machine and included Android SDK](https://docs.codemagic.io/specs-macos/xcode-27-1/)
- [Codemagic YAML manual and automatic triggers](https://docs.codemagic.io/yaml/yaml/)
- [Codemagic encrypted environment-variable groups](https://docs.codemagic.io/building/environment-variable-groups/)
- [Expo Free plan limits and reset behavior](https://docs.expo.dev/billing/faq/)
- [Expo local builds, supported host systems, and limitations](https://docs.expo.dev/build-reference/local-builds/)
- [Expo programmatic access and robot roles](https://docs.expo.dev/accounts/programmatic-access/)
- [GitHub Actions billing and shared included usage](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [GitHub included usage and stop-usage budgets](https://docs.github.com/en/billing/reference/product-usage-included)
- [GitHub Actions budgets and included-usage alerts](https://docs.github.com/en/billing/how-tos/set-up-budgets)
