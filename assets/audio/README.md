# DashQuest audio assets

No audio files are installed in this repository yet. The sound settings UI and
the audio service are implemented, but they stay silent until licensed assets
are added and registered.

## Required structure (when assets are approved)

```text
assets/audio/
  music/
    background-loop.mp3
  sfx/
    coin.mp3
    jump.mp3
    slide.mp3
    collision.mp3
    game-over.mp3
    ui-click.mp3
```

- Music: one seamless loop, MP3 or M4A, recommended `< 5 MB`.
- Effects: short MP3/WAV clips, recommended `< 1 second` for coin/jump/slide/UI
  and `< 2 seconds` for collision/game over.
- Do not download copyrighted material. Use original, commissioned, or
  explicitly licensed royalty-free files and record the license/source in the
  project records before shipping.

## Registering assets

1. Add the files under the paths above.
2. Open `src/audio/audioAssets.ts`.
3. Replace `null`/empty entries with static `require(...)` calls, for example:

```ts
export const AUDIO_ASSETS: AudioAssetRegistry = {
  music: require('../../assets/audio/music/background-loop.mp3'),
  effects: {
    coin: require('../../assets/audio/sfx/coin.mp3'),
    jump: require('../../assets/audio/sfx/jump.mp3'),
    slide: require('../../assets/audio/sfx/slide.mp3'),
    collision: require('../../assets/audio/sfx/collision.mp3'),
    gameOver: require('../../assets/audio/sfx/game-over.mp3'),
    ui: require('../../assets/audio/sfx/ui-click.mp3'),
  },
};
```

4. Rebuild the development client or preview build so Metro bundles the new
   files.
5. Re-run TypeScript, `scripts/verifyAudio.ts`, and device checks.

Until step 3 is complete, both sound preferences default to OFF and the Home
settings card shows `ASSET PENDING`. Missing assets never crash gameplay.
