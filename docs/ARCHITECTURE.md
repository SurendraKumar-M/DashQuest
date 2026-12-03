# DashQuest architecture

This document describes the current implementation. Source code is authoritative when this document and code differ.

## Entry point and structure

`index.ts` registers `App.tsx` with Expo. `App.tsx` provides `GestureHandlerRootView`, wraps the app in `SoundSettingsProvider`, and renders the status bar plus the active `Phase3Game`.

| Area | Responsibility |
|---|---|
| `src/phase0/Phase0Demo.tsx` | Standalone Skia/frame-timing foundation demo; not mounted by the current app entry. |
| `src/game/phase1/` | Road geometry, swipe input, player runtime/state transitions, and the Phase 1 rendering demo. |
| `src/game/phase2/` | Obstacle pool/spawning, collision checks, Phase 2 simulation/rendering, and the development debug panel. |
| `src/game/phase3/` | Integrated game simulation, coins, score, rendering buffers/slots, HUD, home/results UI, and persistence. |
| `src/audio/` | Sound preference rules, asset registry, playback controller, `expo-audio` adapter/service, AsyncStorage bridge, provider, and Home settings card. |
| `scripts/verifyPhase2.ts` | Standalone Phase 2 simulation scenarios. |
| `scripts/verifyPhase3.ts` | Standalone Phase 3 simulation scenarios. |
| `scripts/verifyAudio.ts` | Standalone sound-preference and playback-controller scenarios. |
| `.maestro/flows/` | Android end-to-end UI flows. |

Phase 1 and Phase 2 components remain in the source tree, but `App.tsx` currently renders Phase 3 directly.

## Stack and configuration

Versions below are those declared in the current `package.json`: Expo `~58.1.0`, React Native `0.88.1`, React `19.3.0`, TypeScript `~6.0.3`, Skia `2.14.0`, Reanimated `4.7.1`, Worklets `0.13.0`, Gesture Handler `~3.3.0`, AsyncStorage `2.2.0`, and Expo Audio `~58.0.12`. `zustand` `5.1.0` is also declared but is not imported. Expo Audio is imported by `src/audio/`; six local sound-effect assets are registered, with no background-music asset.

`app.json` sets portrait orientation, app identifiers, and Expo plugins. `eas.json` defines internal Android development and preview APK profiles plus a production profile. The root TypeScript configuration extends Expo's base config and enables `strict`.

## Simulation and rendering

The game loop uses Reanimated `useFrameCallback`. It clamps long frame deltas using the existing `MAX_FRAME_MS` setting and mutates simulation/runtime data in the frame callback. Shared values publish values needed by rendering. React Native Worklets `scheduleOnRN` transfers throttled HUD updates and game-over notifications back to the React Native thread.

The scene is rendered in a React Native Skia `Canvas`. Road perspective and lane positions come from `phase1/geometry.ts`; player, obstacle, and coin positions are derived from shared values. Obstacle and coin data are copied into fixed-size render buffers and exposed through memoized `ObstacleSlot` and `CoinSlot` components. The current pools are sized by `MAX_ACTIVE_OBSTACLES` and `MAX_ACTIVE_COINS` in the corresponding tuning modules.

```mermaid
flowchart TD
  Input[Gesture Handler swipes] --> SharedInput[Shared input values]
  SharedInput --> Loop[Reanimated frame callback / Worklet]
  Loop --> Player[Player state and movement]
  Loop --> Obstacles[Obstacle spawning and movement]
  Loop --> Coins[Coin spawning and movement]
  Obstacles --> Collision[Collision checks]
  Coins --> Collection[Coin collection]
  Collision --> Score[Phase and score state]
  Collection --> Score
  Score --> Buffers[Shared values and render buffers]
  Buffers --> Canvas[Skia Canvas and entity slots]
  Score --> RN[Throttled HUD / game-over callback on RN]
  RN --> UI[Native HUD, home, and results UI]
```

### Input and player

`GestureDetector` with `usePanGesture` recognizes horizontal swipes for lane changes and vertical swipes for jump or slide. `phase1/input.ts` records gestures in shared values; `playerState.ts` consumes those inputs and advances lane interpolation, jump physics, slide duration, height, and run animation state. The logical lane is one of three lanes; `laneVisual` interpolates the rendered/collision position.

### Obstacles and collision

`phase2/spawnSystem.ts` manages a fixed obstacle pool and seeded random spawn state. `obstacleSimulation.ts` advances active obstacles. `collisionSystem.ts` checks obstacle distance and lane alignment, with jump clearance for low barriers and slide clearance for overhead barriers. Road blocks have no jump/slide escape. The Phase 3 simulation reuses these Phase 2 systems.

### Coins and scoring

`phase3/coinSystem.ts` manages a fixed coin pool and seeded automatic coin spawning. `coinSimulation.ts` advances coins and marks a coin collected when distance and lane tolerances are met. The Phase 3 step adds distance-based score and coin score, and evaluates coin collection and collision during the simulation step. Current tuning assigns 100 points per coin and a distance multiplier of 0.1 per world unit.

### Phase 3 lifecycle and UI

The runtime defines `READY`, `RUNNING`, `PAUSED`, `COLLIDED`, and `GAME_OVER`. The frame callback starts a ready runtime. A collision enters `COLLIDED`; after `COLLISION_TO_GAME_OVER_MS` (currently 900 ms), the simulation transitions to `GAME_OVER` and notifies the React Native side.

The HUD and home screen use native React Native views/text with testIDs and accessibility labels. The development phase probe is native text; the in-canvas gameplay/debug graphics are Skia text and are not Android accessibility text. `GameOverOverlay.tsx` is a native animated results overlay with Play Again and Home controls. `PauseOverlay.tsx` is a matching native overlay with Resume and Home controls; the top-right pause control is shown only while the run is RUNNING and no overlay is visible.

### Home and persistence

The home screen is implemented inside `Phase3Game.tsx`. It presents best score, lifetime coins, games played, the `SOUND SETTINGS` card, and Play. `phase3/storage.ts` reads/writes three AsyncStorage keys defined in `phase3/tuning.ts`: `@dashquest/bestScore`, `@dashquest/lifetimeCoins`, and `@dashquest/totalGames`. At game over, the app keeps the maximum best score, adds run coins, increments games played, and guards against duplicate persistence per session. Persisted integer values are checked on load. The current storage helper falls back to defaults if loading fails and suppresses save errors; this behavior is a known reliability limitation, not a guarantee of persistence. MVP 1.0 is local-only and guest-only: there is no account system, cloud sync, or remote storage path.

Sound preferences use separate keys, `@dashquest/settings/musicEnabled` and `@dashquest/settings/sfxEnabled`. They are loaded once by `SoundSettingsProvider` before the Home toggles become interactive, to avoid a default/loaded flicker, and are saved when toggled. These keys are independent of the three statistics keys.

### Development controls

`DebugPanel` is mounted only under `__DEV__`. It can control automatic spawning, seed/reset state, spawn obstacles, request a coin or road block, and force game over. These controls are test/development aids, not production gameplay. Maestro flows that require them must run on a development build. Manual coin and road-block requests still enter the normal Phase 3 simulation, collection, and collision systems. The `__DEV__` gate must remain; debug controls must not appear in production builds.

### Lifecycle and background behavior

The runtime defines `PAUSED`, and `phase3Simulation.ts` exports pause/resume helpers that only change the phase. During a RUNNING frame, `Phase3Game.tsx` processes a pause request before simulation, clears pending swipe input, publishes the frozen state, and deactivates the existing frame callback. Resume reactivates the same callback without recreating it; the first frame establishes timing and resume processing precedes the next simulation step. Home also deactivates the callback. The `AppState` listener requests a pause when the app leaves the active state while RUNNING, while a PAUSED run remains paused. This lifecycle is implemented in source; pause and resume have been manually verified, while background auto-pause device verification remains pending.

### Audio

`SoundSettingsProvider` owns the React state and persistence for the two independent preferences. It wraps the app and forwards preference, screen, phase, and `AppState` changes to the singleton `audioService`. `AudioPlaybackController` contains the pure playback decision logic and calls a thin adapter; `scripts/verifyAudio.ts` exercises that controller with mock adapters and storage, so lifecycle rules can be verified without native modules.

The `expo-audio` adapter owns at most one looping music player and a fixed sound-effect voice pool. Music starts only after preferences load and only when the music preference is on, an asset exists, the app is active, and the screen is Home or the run is RUNNING. `AUDIO_ASSETS.music` is `null`, so background music remains unavailable and defaults OFF. PAUSED, COLLIDED, GAME_OVER, backgrounding, or disabling the preference pauses music; the controller tracks whether music is already active so resume reuses the same player instead of restarting it. Effects are scheduled from the frame callback through `scheduleOnRN` only for real coin collection, jump, slide, collision, and game-over events, plus existing UI button actions. Coin collection is guarded by the simulation's collected event and RUNNING phase; collision and game-over sounds are guarded once per session.

`RealtimeSoundEffectPlayers` pre-creates at most ten native voices: three coin, two jump, two slide, one collision, one game-over, and one UI voice. It waits for Expo Audio readiness and awaits `seekTo(0)` before playback. Requests are never queued: an immediately available voice starts the effect; if all voices are active, the oldest active voice is reclaimed; if all are still loading/starting, that request is dropped. Distinct pools prevent one effect from interrupting another. Terminal phases cancel active movement effects while preserving collision/game-over one-shots; pause, leaving gameplay, backgrounding, SFX-off, and session changes cancel applicable active voices. Session IDs reject delayed callbacks from an earlier run. Playback completion and native errors are handled through status listeners; missing assets are ignored safely, errors are reported once per effect, and disposal removes listeners and players. Playback remains outside the simulation/render loop.

The six registered SFX map to `assets/audio/sfx/coin-pickup.wav` (coin), `jump.wav` (jump), `slide.wav` (slide), `collision.wav` (obstacle collision), `game-over.wav` (game over), and `menu-click.wav` (UI). The asset directory contains these local WAV files; the supplied Kenney impact/interface license records identify CC0 terms in `licenses/`. When no stored preference exists, SFX defaults ON because its assets are registered; music defaults OFF because no track is registered. Stored preferences remain independent. Automated verification covers scheduling/readiness and lifecycle behavior, but native audible playback still requires Android device verification.

### Planned monetization boundary (not implemented)

MVP 1.0 is planned to use optional, player-initiated rewarded advertisements only. There is currently no ad SDK, ad UI, consent flow, provider callback, or reward grant in the source or dependencies. When separately authorized, ad integration must remain outside the core simulation path, must not block gameplay, must use provider-confirmed completion, and must handle offline/no-fill/cancellation safely. No ad SDK or dependency should be added without explicit approval.

## Verification architecture

The `scripts/verifyPhase*.ts` and `scripts/verifyAudio.ts` files exercise simulation and audio-controller logic without a device. `.maestro/flows/` exercises app UI on Android. The repository currently has no `test` script or declared TypeScript script runner; see [TESTING.md](TESTING.md) for current commands and limitations.
