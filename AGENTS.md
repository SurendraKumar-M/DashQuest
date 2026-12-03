# DashQuest agent instructions

## Project identity

DashQuest is an offline-first, portrait-oriented, three-lane endless runner built with Expo, React Native, TypeScript, and React Native Skia. The active application entry point renders the Phase 3 game. Development is phase-based; Phase 4 is **NOT AUTHORIZED**.

MVP 1.0 is **Android-first**, **guest-only**, **offline-first**, and **local-only**. Its only planned monetization is optional, player-initiated rewarded advertisements. No ad SDK is selected or integrated. IAP, subscriptions, Season Pass, cloud save, shared Android/iOS identity, achievements, leaderboards, missions, cosmetics, and power-ups are outside MVP 1.0.

## Required onboarding

Before any work, every AI coding agent (including GitHub Copilot, OpenCode, Claude Code, Cursor, and future agents) must:

1. Read this file and [PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md), [MVP_LAUNCH_PLAN.md](docs/MVP_LAUNCH_PLAN.md), [ARCHITECTURE.md](docs/ARCHITECTURE.md), [DEVELOPMENT_PHASES.md](docs/DEVELOPMENT_PHASES.md), [CURRENT_STATUS.md](docs/CURRENT_STATUS.md), and [AGENT_COORDINATION.md](docs/AGENT_COORDINATION.md).
2. Inspect `git status` and `git diff`, including relevant untracked files. Preserve all existing work.
3. Inspect the relevant implementation and tests. Documentation is not a substitute for source-of-truth code.
4. Confirm the active phase, explicit task authorization, file scope, and verification plan before making significant changes.

GitHub Copilot must also follow [.github/copilot-instructions.md](.github/copilot-instructions.md).

## Scope and phase authorization

- Implement only the task the user explicitly authorized.
- Never begin a future phase, add future-phase features, or interpret a recommendation as approval.
- Phase 4 remains **NOT AUTHORIZED** until the user explicitly approves starting it.
- Do not treat the MVP roadmap as authorization. Android MVP 1.0, rewarded ads, iOS, identity, cloud, and feature expansion each require explicit approval.
- Do not change gameplay behavior during documentation or test-maintenance tasks.
- Do not install packages, upgrade dependencies, or modify build configuration without explicit approval.
- Do not add an ad SDK, purchase flow, authentication, cloud service, or analytics integration without explicit approval and policy/data-safety review.

## Engineering rules

- Preserve the current TypeScript, React Native, Skia, Reanimated, Worklets, and Gesture Handler architecture unless the user approves an architectural change.
- Make the smallest scoped change; avoid unrelated refactors, duplicate logic, silent interface changes, and unnecessary dependencies.
- Keep frame-loop work on the existing simulation/worklet path. Do not add per-frame React state updates or avoidable allocations.
- Preserve offline gameplay, guest play, local-only progress, and the existing persistence keys/data. Validate persisted values and consider migration impact before proposing persistence changes.
- Any future rewarded-ad work must keep ads optional and player-initiated, never required to play, safe offline or when unavailable, and must grant rewards only after provider-confirmed completion without duplicates. Use test units until production units are approved.
- Prefer precise types; avoid `any`. Handle failures visibly and consistently with nearby code.
- Follow existing naming, formatting, and component patterns.

## Verification and documentation

- Use the smallest relevant existing verification command. See [TESTING.md](docs/TESTING.md).
- Never claim a test passed unless it was actually executed and its result observed. Report `PASS`, `FAIL`, `PENDING`, `NOT TESTED`, `BLOCKED`, or `NEEDS REVIEW` accurately.
- Never remove gameplay assertions to make a test pass.
- Label features as **Implemented**, **Implemented but not fully verified**, **Pending**, or **Deferred**. Do not claim completeness or passing status without checking source and observed evidence.
- Update [CURRENT_STATUS.md](docs/CURRENT_STATUS.md) after each completed task. Update other documentation when the change affects architecture, testing, decisions, performance, launch scope, monetization, or phase status.
- Do not commit unless the user explicitly requests it.

## Completion report

Report the task and phase, findings, files changed, implementation, tests executed and results, tests not run, remaining issues/risks, documentation updated, and a recommended next action. Recommendations are not authorization; stop when the requested task is complete.
