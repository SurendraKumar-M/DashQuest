# DashQuest Copilot instructions

Before acting, read and follow the repository's [master instructions](../AGENTS.md). Also read:

- [Current project status](../docs/CURRENT_STATUS.md)
- [MVP 1.0 launch plan](../docs/MVP_LAUNCH_PLAN.md)
- [Development phases and authorization](../docs/DEVELOPMENT_PHASES.md)
- [Architecture](../docs/ARCHITECTURE.md)
- [Agent coordination](../docs/AGENT_COORDINATION.md)

Inspect the existing implementation and relevant tests before editing. Inspect `git status` and `git diff` first; preserve user and other-agent changes. Work only within the explicitly approved scope. Never start a future phase—Phase 4 is **NOT AUTHORIZED** without explicit user approval. Avoid unrelated refactoring and dependency changes. MVP 1.0 is Android-first, guest-only, offline-first, and local-only. Its only planned monetization is optional, player-initiated rewarded ads; no ad SDK is selected or integrated. Do not add purchases, authentication, cloud services, ad SDKs, or feature-expansion work without explicit approval. Run relevant existing tests, report truthful results, and update `docs/CURRENT_STATUS.md` before finishing.
