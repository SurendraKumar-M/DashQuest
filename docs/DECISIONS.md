# Project decisions

This is a lightweight record of confirmed architecture and product decisions. Dates are marked **Not recorded** rather than inferred. Product-direction entries record intent only; they do not authorize implementation.

| ID | Date | Decision | Reason / evidence | Status |
|---|---|---|---|---|
| DQ-001 | Not recorded | Use Expo, React Native, and TypeScript for the mobile application. | Declared in project configuration and dependencies. | Confirmed |
| DQ-002 | Not recorded | Render the runner as pseudo-3D with React Native Skia rather than a true 3D engine. | Existing road perspective and entities are drawn in Skia canvases. | Confirmed |
| DQ-003 | Not recorded | Advance gameplay through the existing Reanimated frame callback/worklet architecture and shared values. | Current Phase 1–3 loops and simulation modules implement this path. | Confirmed |
| DQ-004 | Not recorded | Keep core gameplay offline and store run statistics locally with AsyncStorage. | Product requirement and current persistence implementation. | Confirmed |
| DQ-005 | Not recorded | Use fixed-size pools/render buffers for frequently spawned obstacles and coins. | Current Phase 2/3 tuning and system implementations. | Confirmed |
| DQ-006 | Not recorded | Develop in explicit phases; require user approval before a phase transition. | Project governance requirement. Phase 4 is not authorized. | Confirmed |
| DQ-007 | 2026-12-03 | Launch Android first, then iOS. | Owner-confirmed MVP 1.0 launch direction. | Confirmed |
| DQ-008 | 2026-12-03 | Use guest play only; do not require account creation or sign-in for MVP 1.0. | Owner-confirmed MVP 1.0 access model. | Confirmed |
| DQ-009 | 2026-12-03 | Keep MVP 1.0 progress local to the device; do not add cloud save or cross-device identity. | Owner-confirmed MVP 1.0 persistence scope. | Confirmed |
| DQ-010 | 2026-12-03 | Use optional, player-initiated rewarded advertisements as the only MVP monetization. | Owner-confirmed monetization direction. No ad SDK is selected or integrated. | Confirmed; implementation pending separate approval |
| DQ-011 | 2026-12-03 | Rewarded ads must be optional, clearly disclosed, declinable, never required to play, safe when offline or unavailable, and reward only after provider-confirmed completion without duplicate grants. | Owner-confirmed ad requirements. | Confirmed as requirements; not implemented |
| DQ-012 | 2026-12-03 | Exclude IAP, subscriptions, Season Pass, cloud save, shared identity, achievements, leaderboards, missions, cosmetics, and power-ups from MVP 1.0. | Owner-confirmed MVP 1.0 scope boundaries. | Confirmed |
| DQ-013 | 2026-12-03 | Sequence product work as Android MVP 1.0, Android 1.x improvements, iOS launch, shared identity/platform services, cloud/account linking, then optional feature expansion after separate approval. | Owner-confirmed roadmap sequence. | Confirmed as planning; does not authorize work |
| DQ-014 | 2026-12-03 | Keep debug controls `__DEV__`-only and out of production UI. | Existing implementation pattern and test-safety requirement. | Confirmed |
| DQ-015 | 2026-12-03 | Implement pause/resume with the existing `PAUSED` lifecycle and frame callback: deactivate/reactivate the same callback, preserve the run, auto-pause backgrounded RUNNING games, preserve PAUSED games, and use the existing Home screen rather than a new navigation system. | Authorized pause/resume task and existing Phase 3 architecture. | Implemented; device verification pending |

No decision is recorded here about future architecture, networking, audio behavior, or replacing existing systems. `expo-audio` and Zustand are declared dependencies but had no imports in the inspected app/source; their intended future use requires confirmation. No ad SDK has been selected or approved. Roadmap decisions record intent only and do not authorize Phase 4 or any pending feature.
