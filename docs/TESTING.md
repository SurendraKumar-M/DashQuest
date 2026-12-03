# Testing strategy

Testing results must be reported truthfully. A selector being visible or a screenshot looking correct does not prove simulation behavior. Never remove gameplay assertions to obtain a passing UI flow. Maestro selectors should be checked against the actual Android accessibility hierarchy.

## TypeScript

```powershell
npx tsc --noEmit -p tsconfig.json
```

## Expo Doctor

```powershell
npx expo-doctor
```

If `npx` proposes downloading/installing a package, stop and seek approval rather than installing it implicitly.

On 2026-12-03 the check returned 19/20: `expo` was expected at `~58.1.1` but found at `58.1.0`. Do not change dependencies to clear this without explicit approval.

## Simulation verification

The repository includes:

- `scripts/verifyPhase2.ts` — obstacle avoidance/collision scenarios and stop/reset behavior.
- `scripts/verifyPhase3.ts` — coin collection/lane behavior, distance score, game-over timing, frozen game-over state, pause/resume state preservation, pause rejection outside RUNNING, and reset behavior.
- `scripts/verifyAudio.ts` — sound defaults, persistence, independent toggles, bounded voice limits, ten rapid coin requests, oldest-voice reclaim without backlog, simultaneous independent effects, pre-readiness discard, SFX-off, pause/resume, app background/foreground, terminal cancellation, one-shot collision/game-over events, stale-session rejection, missing assets, failure containment, and disposal using mock players/adapters.

There are no corresponding npm scripts. `package.json` does not declare `tsx`, and the inspected local `node_modules/.bin` does not contain `tsx` or `ts-node`. Run without allowing `npx` to fetch packages:

```powershell
npx --no-install tsx scripts/verifyPhase2.ts
npx --no-install tsx scripts/verifyPhase3.ts
npx --no-install tsx scripts/verifyAudio.ts
```

`tsx` is not a declared dependency, but `npx --no-install tsx scripts/verifyPhase3.ts` and `scripts/verifyAudio.ts` did resolve in the current agent environment on 2026-12-03. Whether it resolves elsewhere depends on the environment. Do not let `npx` download it implicitly. If it does not resolve, treat the command as **BLOCKED**.

## Audio verification

`scripts/verifyAudio.ts` uses in-memory storage and mock audio players/adapters. It verifies immediate bounded playback, oldest-active-voice reclamation, request dropping when voices are not ready, independent pools, and lifecycle/session cancellation. It does not load Metro's static WAV requires and does not prove native playback or device audio routing. An Android development build checks that the registered static asset paths bundle successfully.

The registered SFX are `coin-pickup.wav`, `jump.wav`, `slide.wav`, `collision.wav`, `game-over.wav`, and `menu-click.wav` under `assets/audio/sfx/`. The supplied license records in `licenses/` identify Kenney Impact Sounds and Interface Sounds as CC0. No continuous background music is approved or registered; music defaults OFF, while SFX defaults ON only when there is no stored preference. Device playback and audio routing remain **NOT TESTED** until verified on Android. Do not report native playback as working from the mock tests alone.

### Android sound reliability procedure

On the existing `Pixel_9` development emulator:

1. Install the latest development build, launch DashQuest, set `SFX ON` and `Music OFF`, and confirm media volume is audible.
2. Start a fresh run. Use the development controls to request several coins and collect them; verify one pickup sound per actually collected coin, and none merely on spawn.
3. Perform several valid jumps and slides in succession. Verify one corresponding effect per accepted state transition; attempt an invalid/no-op gesture and confirm it does not create an effect.
4. Trigger a coin collection and jump close together. Confirm both distinct effects remain audible rather than one cutting off the other. Repeat jumps/coins rapidly enough to exercise same-effect replay.
5. Trigger an obstacle collision and wait for game over. Confirm collision and game-over sounds each play once.
6. Repeat with SFX OFF; no new gameplay effects should play. Turn SFX ON and verify new events work.
7. Pause during an effect, resume, and trigger a new effect; confirm the interrupted effect is not replayed and only the new event plays. Repeat by sending the app to the background while RUNNING, then return and verify it remains paused until resumed.
8. Record emulator/build version, steps, audible result, and any Android log errors. Report native audible playback separately from mock verification and Android build success.

## Maestro Android flows

Maestro flows use `com.dashquest.app`. Run an individual flow from the repository root:

```powershell
maestro test .maestro/flows/01_launch.yaml
maestro test .maestro/flows/02_player_controls.yaml
maestro test .maestro/flows/03_game_over.yaml
maestro test .maestro/flows/04_restart.yaml
maestro test .maestro/flows/05_home.yaml
maestro test .maestro/flows/06_persistence.yaml
maestro test .maestro/flows/07_coin_collection.yaml
maestro test .maestro/flows/08_natural_collision.yaml
maestro test .maestro/flows/09_pause_resume.yaml
maestro test .maestro/flows/10_background_pause.yaml
```

Run the configured suite with:

```powershell
maestro test .maestro/flows
```

The flows cover launch/HUD, gestures, debug-triggered game over, restart, Home, persistence smoke checks, normal coin collection, natural road-block collision, pause/resume/Home, the GAME_OVER pause guard, and backgrounding while running or paused. Flows that use debug controls require a development build because `DebugPanel` is gated by `__DEV__`. Flow 03 uses the force-game-over debug control; it verifies the overlay/lifecycle, not natural collision. Flow 06 checks persisted-stat labels after relaunch but does not prove values changed or lifetime coins increased. Flows 09 and 10 are new and have not yet been executed.

Latest known user-run results are recorded in [CURRENT_STATUS.md](CURRENT_STATUS.md); do not infer passing status from earlier flows reaching their final steps.

## Manual device checks

On Android, use a portrait emulator/device and verify:

- left/right lane changes, jump, and slide;
- actual coin collection, one-time count increment, and score increment;
- a normal obstacle collision and game-over transition;
- pause during a run, including frozen simulation, visible overlay, and blocked gestures;
- resume with preserved score/coins/distance/player/obstacles/collected coins and no delta-time jump;
- Home from pause, followed by a clean new run;
- backgrounding while running (auto-pause on return) and while paused (pause preserved);
- Home `SOUND SETTINGS`: both toggles respond, show ON/OFF, and persist after an app relaunch;
- music respects Home/RUNNING/PAUSED/GAME_OVER, turns off immediately when toggled OFF, and resumes without restarting when toggled ON or after Resume;
- SFX off blocks new effects and SFX on re-enables them, independently of music;
- backgrounding stops music and effects; returning does not resume music while paused;
- SFX plays for actual collection, jump, slide, collision, game-over, and menu/button events when enabled; SFX OFF blocks new effects;
- music remains silent because no background-music asset is registered, including when its preference is enabled;
- returning from background and resuming does not create duplicate players or replay completed events;
- pause unavailable after collision or game over;
- Play Again and Home;
- best score, lifetime coins, and games played across multiple completed runs and an application relaunch;
- no crash, duplicate game-over callback, or unexpected state reset.

Repeat on iOS when an appropriate device/build environment is available. Record device, OS, build type, steps, result, and artifacts. Keep simulation assertions and device evidence separate.

## Build and runtime modes

| Mode | Project command/profile | Use |
|---|---|---|
| Metro/dev server | `npm start` | Development bundle/service; does not by itself establish preview/release performance. |
| Local Android development build | `npm run android` | Runs `expo run:android`; requires Android native build tooling. |
| EAS development build | `eas build --profile development --platform android` | Internal APK with development client; debug controls are available in dev mode. |
| EAS preview build | `eas build --profile preview --platform android` | Internal APK without development client; use for preview behavior and performance. |
| EAS production build | `eas build --profile production --platform android` | Production build profile. |
| Local iOS build | `npm run ios` | `expo run:ios`; requires macOS and iOS tooling. |

Maestro flows depending on `__DEV__` controls should use a development client. Measure performance separately in a preview/release build; do not treat development-build FPS as a release baseline. EAS CLI/device/build results have not been verified by this documentation task.

## Rewarded ads (future, when authorized)

No ad implementation exists, so there are currently no ad tests to run. When a rewarded-ad implementation is separately authorized, verification must cover at least:

- ad availability with no network and with no-fill inventory;
- explicit player disclosure and a working decline path;
- optionality: the player can start, continue, and complete a game without viewing an ad;
- reward granted only after provider-confirmed completion;
- no reward on cancel, failure, interruption, or timeout;
- no duplicate reward for the same completed view;
- test ad units used until production units are explicitly approved;
- consent/privacy/age and Google Play policy requirements;
- app stability when the ad provider is slow, unavailable, or errors.

Ad evidence must be recorded separately from gameplay verification. A successful ad view does not prove gameplay correctness, and gameplay passing does not prove ad compliance.

## MVP 1.0 acceptance focus

The first release target is Android. Acceptance must cover:

- guest play with no sign-in gate;
- full core gameplay with network disabled;
- local persistence across relaunch;
- optional rewarded ads that can be declined without affecting play;
- no in-app purchases, subscriptions, cloud save, or shared identity;
- Android preview/release build tested independently of Metro.

iOS verification is deferred until the iOS launch phase.

## Result vocabulary

Use `PASS` only for an executed check with observed successful output. Use `FAIL` for an executed check that did not meet its assertion, `NOT TESTED` when not executed, `BLOCKED` when a prerequisite prevents execution, `PENDING` for outstanding acceptance, and `NEEDS REVIEW` when evidence is incomplete.
