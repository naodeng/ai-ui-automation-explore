# ego-lite / ego-browser Skill — Research + Installation Verification

**Date:** 2026-12-04  
**Scope:** official source and local installation/host check only. The M1 demo has not been opened or modified. No model call, test suite, Chrome data migration, or telemetry capture was performed.

## Official sources

- [Repository README](https://github.com/citrolabs/ego-lite): describes ego lite as a local browser with per-agent Spaces, lists macOS and Windows support, and lists Linux on the roadmap.
- [Latest official Release](https://github.com/citrolabs/ego-lite/releases/tag/v2.2.1): current release checked as `v2.2.1`, published 2026-11-16.
- [Repository license](https://github.com/citrolabs/ego-lite/blob/main/LICENSE): MIT.
- [ego-browser Skill](https://github.com/citrolabs/ego-lite/blob/main/skills/ego-browser/SKILL.md): version metadata `2.2.1`; instructs users to run `ego-browser skill` before browser work.
- Official install options in the README: download the app, or install only the Skill with `npx skills add citrolabs/ego-lite`. The npx command was not run in this round.
- The README says browser data and cookies stay on-device and describes telemetry as narrow product signals (example: whether the app is set as default browser). This is the vendor's statement; it was not independently measured.

## Local verification

Environment: macOS. App bundle build number and full OS build were not collected.

1. `command -v ego-browser && ego-browser skill` — **PASS**, exit code `0`.
   - CLI path: `/Users/inaodeng/.local/bin/ego-browser`
   - Output: `ego-browser usage guide v2.2.1 (macos)`.
2. Attempted to create an empty TaskSpace in the default sandbox — **FAIL**, exit code `4`; Ego Lite reported XPC/connection errors and requested Full Access or manual launch.
3. Retried the same empty TaskSpace check with Full Access — **PASS**, exit code `0`.
   - `taskSpace("ego-lite installation verification")` returned TaskSpace `24`, ownership `agent`, one agent-created Page `p1` at `chrome://newtab/`.
   - No website was opened and no user-created page was inspected or adopted.
4. Closed TaskSpace `24` with `task.finish({ keep: [] })` using Full Access — **PASS**, exit code `0`.

This verifies the local `ego-browser` guide and that the Ego Lite host can start and provide a blank TaskSpace when launched with Full Access. It does not independently establish the app's bundle version, a fresh-install procedure, Chrome migration behavior, or privacy/network behavior.

## Demo follow-up

The initial research/install phase did not visit the Demo. After the user asked to complete the tool without pausing, one local M1-R02 run was performed and recorded separately in [m1-r02-20261204.json](m1-r02-20261204.json), with a [full-page screenshot](m1-r02-20261204.png). That run does not turn the statements above about telemetry, real-profile migration, or broader security into independently verified claims.
