# DashQuest project overview

DashQuest is an offline-first mobile endless runner. The player runs along a pseudo-3D road, changes between three lanes, jumps or slides to avoid hazards, collects coins, and tries to improve their score and distance.

## Product and gameplay

- **Launch platform:** Android first for MVP 1.0; iOS follows after the Android MVP is stable and accepted.
- **Core loop:** Run continuously, move left/right between three lanes, jump, slide, avoid obstacles, and collect coins.
- **Hazards:** Road blocks require a lane change; low barriers can be jumped; overhead barriers can be slid under.
- **Scoring:** Distance contributes to score; each collected coin adds score. A collision ends the run after the collision transition.
- **Results and restart:** Game over presents run score, best score, distance, and coins, with Play Again and Home actions.
- **Persistence:** Best score, lifetime coins, and games played are stored locally. Core play does not require network access.
- **Access:** Guest play only; no mandatory account or sign-in.
- **Monetization:** Optional, player-initiated rewarded advertisements only. No ad SDK is selected or integrated yet.

## Confirmed MVP 1.0 boundaries

MVP 1.0 is Android-first, guest-only, offline-first, and local-only. It has no in-app purchases, subscriptions, Season Pass, cloud save, shared Android/iOS identity, achievements, leaderboards, missions, cosmetics, power-ups, or additional monetization.

Rewarded ads, when separately authorized, must remain optional and must never be required to start, continue, or complete a game. No ad integration exists today.

## Feature status

Status labels used in project documentation:

- **Implemented** — present in the current source.
- **Implemented but not fully verified** — present in source, but device/end-to-end acceptance evidence is incomplete.
- **Pending** — not implemented, not authorized, or awaiting verification.
- **Deferred** — intentionally postponed beyond MVP 1.0.

| Area | Status |
|---|---|
| Three-lane movement, jump, slide | Implemented |
| Obstacles, collision, avoidance | Implemented |
| Coins, score, distance, HUD | Implemented but not fully verified |
| Game over, results, restart, Home | Implemented but not fully verified |
| Local persistence | Implemented but not fully verified |
| Guest play without accounts | Implemented |
| Offline core gameplay | Implemented; standalone preview verification pending |
| Development debug controls | Implemented; `__DEV__`-only |
| User-facing pause/resume | Implemented but not fully verified |
| Sound and music controls | Pending |
| Onboarding or instructions | Pending |
| Background/foreground gameplay pause | Implemented but not fully verified |
| Rewarded advertisements | Pending; no SDK or integration |
| Settings | Pending |
| iOS launch | Deferred |
| Accounts, cloud save, shared identity | Deferred |
| IAP, subscriptions, Season Pass | Deferred |
| Achievements, leaderboards, missions, cosmetics, power-ups | Deferred |
| Additional monetization | Deferred |

## Current development objectives

Phases 0–2 are recorded as completed and approved. Phase 3 is implemented, with final device and acceptance verification still pending. Phase 4 is **NOT AUTHORIZED**.

The post-Phase 3 product sequence is Android MVP 1.0, Android MVP 1.x improvements, iOS launch, shared identity/platform services, cloud/account linking, and then optional feature expansion only after separate approval. This sequence does not authorize implementation.

See [MVP_LAUNCH_PLAN.md](MVP_LAUNCH_PLAN.md) for the full launch scope and monetization requirements, [DEVELOPMENT_PHASES.md](DEVELOPMENT_PHASES.md) for phase governance, and [CURRENT_STATUS.md](CURRENT_STATUS.md) for the live status and blockers.
