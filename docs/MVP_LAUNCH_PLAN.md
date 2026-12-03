# MVP 1.0 launch plan

> Product and release direction confirmed by the project owner. This document records intent; it does **not** authorize implementation. Phase 3 final verification is still pending and Phase 4 remains **NOT AUTHORIZED**. Source code is authoritative for behavior that is actually implemented.

## Confirmed launch direction

- **Android first.** MVP 1.0 targets Android. iOS follows after the Android MVP is stable and accepted.
- **Guest play only.** The player can launch and play without creating an account or signing in.
- **Offline-first.** The complete core game is playable without internet access.
- **Local progress only.** Best score, lifetime coins, and games played stay on the device in MVP 1.0.
- **Rewarded ads only.** Rewarded advertisements are the only planned monetization. They are optional and player-initiated.
- **No ad SDK is selected or integrated.** Any ad integration requires separate explicit approval, dependency review, and privacy/policy review.
- **No in-app purchases, subscriptions, Season Pass, cloud save, or shared Android/iOS identity** in MVP 1.0.
- **Phase 4 remains not authorized.** The roadmap below is product sequencing, not permission to start work.

## MVP 1.0 scope

### In scope

- Three-lane endless runner with lane changes, jump, and slide.
- Obstacles, collision, coins, distance, score, game over, results, restart, and Home.
- Local persistence of best score, lifetime coins, and games played.
- Guest play with no mandatory account.
- Core gameplay that works fully offline.
- Optional rewarded advertisements, once separately authorized and implemented.

### Out of scope for MVP 1.0

- Mandatory account creation, sign-in, or shared identity.
- Cloud save, account linking, or cross-device progress.
- In-app purchases, subscriptions, Season Pass, or paid currency.
- Interstitial, banner, forced, or automatically triggered advertisements.
- Achievements, leaderboards, missions, cosmetics, power-ups, or additional monetization.
- Google Play Games Services, Apple Game Center, or other platform identity services.

## Feature status

Status vocabulary used across the documentation:

- **Implemented** — present in the current source.
- **Implemented but not fully verified** — present in source, but device/end-to-end acceptance evidence is incomplete.
- **Pending** — not implemented, not authorized, or awaiting verification.
- **Deferred** — intentionally postponed beyond MVP 1.0.

| Feature | Status | Evidence / notes |
|---|---|---|
| Three-lane runner, lane switching, jump, slide | Implemented | Phases 1–2 are recorded as completed and approved. |
| Obstacles, spawning, collision, avoidance | Implemented | Phase 2 source and simulation scripts exist. |
| Coins, score, distance, HUD | Implemented but not fully verified | Phase 3 source exists; device acceptance for natural collection and increments is pending. |
| Game over, results, restart, Home | Implemented but not fully verified | Source exists; full Maestro/device acceptance is pending. |
| Local persistence (best score, lifetime coins, games played) | Implemented but not fully verified | AsyncStorage source exists; relaunch and value-change coverage is incomplete. |
| Guest play with no account | Implemented | The current app has no authentication or sign-in gate. |
| Offline core gameplay | Implemented | No network dependency is used by the current game path; standalone preview verification is still pending. |
| Development debug controls | Implemented | `__DEV__`-gated; must not become production UI. |
| User-facing pause/resume | Implemented but not fully verified | HUD pause control, pause overlay, Resume, and frozen-state behavior exist in source; device/Maestro acceptance is pending. |
| Sound and music controls | Implemented but not fully verified | Home `SOUND SETTINGS` card, independent persisted music/SFX toggles, centralized `expo-audio` service, and lifecycle-aware playback exist in source. No audio assets are installed, so playback is silent and defaults are OFF; device verification is pending. |
| Onboarding or instructions | Pending | No onboarding/tutorial screen was found in the inspected source. |
| Background/foreground gameplay pause | Implemented but not fully verified | `AppState` now requests pause before simulation while RUNNING and preserves PAUSED state; device verification is pending. |
| Rewarded advertisements | Pending | No ad SDK, ad UI, consent flow, or reward grant exists. |
| Dedicated settings screen | Pending | Not implemented. Sound controls currently live on the Home screen; no broader settings screen is authorized. |
| iOS launch | Deferred | Planned after the Android MVP is stable and accepted. |
| Accounts, cloud save, shared identity | Deferred | Explicitly outside MVP 1.0. |
| IAP, subscriptions, Season Pass | Deferred | Explicitly outside MVP 1.0 and current monetization direction. |
| Achievements, leaderboards, missions, cosmetics, power-ups | Deferred | Only after separate approval. |
| Additional monetization beyond rewarded ads | Deferred | Only after separate approval. |

## Rewarded advertisement requirements

These are requirements for a future, separately authorized implementation. They are not claims that ads exist today.

- Ads are **optional** and **player-initiated**. There are no automatic, forced, interstitial, or banner ads.
- The player sees a clear explanation before an ad loads and can decline without penalty.
- Ads are **never required** to start, continue, or complete a game.
- A reward is granted only after the ad provider confirms completion.
- A canceled, failed, interrupted, or no-fill ad grants no reward.
- Reward grants must be idempotent: a completed view cannot grant the same reward twice.
- Test ad units are used until production units are explicitly approved.
- Loading, playback, cancellation, unavailable inventory, and offline states must fail safely without blocking gameplay.
- Core gameplay remains fully usable when ads are unavailable or the device is offline.
- Consent, privacy, age-suitability, and Google Play policy requirements must be satisfied before release.
- An ad SDK must not be added without explicit approval, dependency review, and data-safety review.

## Roadmap sequence

The confirmed order is:

1. **MVP 1.0 — Android launch.** Stabilize and verify the current core game, local persistence, and the Android release path.
2. **MVP 1.x — Android improvements.** Incremental Android fixes and improvements after launch.
3. **iOS launch.** Bring the accepted experience to iOS.
4. **Shared identity and platform services.** Only after both platforms are launched and separately approved.
5. **Cloud save and account linking.** Only after identity work is approved.
6. **Achievements, leaderboards, missions, cosmetics, power-ups, and additional monetization.** Only after separate approval.

This sequence does not authorize any phase or feature. Existing phase governance still applies, and Phase 4 remains **NOT AUTHORIZED**.

## Related documents

- [DEVELOPMENT_PHASES.md](DEVELOPMENT_PHASES.md) — phase status and acceptance.
- [DECISIONS.md](DECISIONS.md) — confirmed architecture and product decisions.
- [CURRENT_STATUS.md](CURRENT_STATUS.md) — live implementation and verification status.
- [TESTING.md](TESTING.md) — verification commands and evidence rules.
- [ARCHITECTURE.md](ARCHITECTURE.md) — current implementation and planned boundaries.
