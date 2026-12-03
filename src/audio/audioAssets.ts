import type { AudioSource } from 'expo-audio';

import type { SoundAssetAvailability, SoundEffectName } from './soundSettings';

export interface AudioAssetRegistry {
  /** Looping background music source, or null while no licensed track is installed. */
  music: AudioSource | null;
  /** Reusable short effect sources. Missing entries are simply silent. */
  effects: Partial<Record<SoundEffectName, AudioSource>>;
}

/**
 * Audio assets are intentionally empty right now.
 *
 * Do NOT add remote URLs or unlicensed files. To enable audio, add licensed
 * files under `assets/audio/`, then reference them here with `require(...)`.
 * See `assets/audio/README.md` for the expected structure and licensing note.
 *
 * Keeping this registry empty (instead of pointing at missing files) means the
 * project bundles and runs safely with the sound controls in a silent state.
 */
export const AUDIO_ASSETS: AudioAssetRegistry = {
  music: null,
  effects: {},
};

export function getSoundAssetAvailability(
  assets: AudioAssetRegistry = AUDIO_ASSETS,
): SoundAssetAvailability {
  const hasMusic = assets.music !== null && assets.music !== undefined;
  const hasSfx = Object.keys(assets.effects).some((key) => {
    const source = assets.effects[key as SoundEffectName];
    return source !== null && source !== undefined;
  });

  return { music: hasMusic, sfx: hasSfx };
}
