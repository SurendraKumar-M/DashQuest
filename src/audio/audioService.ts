import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';

import { AUDIO_ASSETS, getSoundAssetAvailability } from './audioAssets';
import {
  AudioPlaybackController,
  type AudioPlaybackAdapter,
} from './audioPlaybackController';
import {
  getDefaultSoundPreferences,
  type AudioPlaybackContext,
  type SoundEffectName,
  type SoundPreferences,
} from './soundSettings';

const INITIAL_CONTEXT: AudioPlaybackContext = {
  screen: 'home',
  phase: 'READY',
  appActive: true,
};

class ExpoAudioAdapter implements AudioPlaybackAdapter {
  private musicPlayer: AudioPlayer | null = null;
  private readonly effectPlayers = new Map<SoundEffectName, AudioPlayer>();
  private released = false;

  playMusic(): void {
    if (this.released) {
      return;
    }

    const source = AUDIO_ASSETS.music;
    if (source === null || source === undefined) {
      return;
    }

    if (this.musicPlayer === null) {
      this.musicPlayer = createAudioPlayer(source, {
        updateInterval: 1000,
        keepAudioSessionActive: false,
      });
      this.musicPlayer.loop = true;
      this.musicPlayer.volume = 0.55;
    }

    if (!this.musicPlayer.playing) {
      this.musicPlayer.play();
    }
  }

  pauseMusic(): void {
    if (this.musicPlayer?.playing) {
      this.musicPlayer.pause();
    }
  }

  pauseEffects(): void {
    for (const player of this.effectPlayers.values()) {
      if (player.playing) {
        try {
          player.pause();
        } catch (error) {
          console.warn('Failed to pause a sound effect while backgrounding.', error);
        }
      }
    }
  }

  playEffect(effect: SoundEffectName): void {
    if (this.released) {
      return;
    }

    const source = AUDIO_ASSETS.effects[effect];
    if (source === null || source === undefined) {
      return;
    }

    let player = this.effectPlayers.get(effect);
    if (player === undefined) {
      player = createAudioPlayer(source);
      this.effectPlayers.set(effect, player);
    }

    void player.seekTo(0).catch((error: unknown) => {
      console.warn(`Failed to rewind the ${effect} sound effect.`, error);
    });
    player.play();
  }

  releaseAll(): void {
    this.released = true;

    if (this.musicPlayer !== null) {
      this.releasePlayer(this.musicPlayer, 'background music');
    }
    this.musicPlayer = null;

    for (const player of this.effectPlayers.values()) {
      this.releasePlayer(player, 'sound effect');
    }
    this.effectPlayers.clear();
  }

  private releasePlayer(player: AudioPlayer, description: string): void {
    try {
      player.pause();
    } catch (error) {
      console.warn(`Failed to pause ${description} during cleanup.`, error);
    }

    try {
      player.remove();
    } catch (error) {
      console.warn(`Failed to release ${description} during cleanup.`, error);
    }
  }
}

class AudioService {
  private readonly availability = getSoundAssetAvailability();
  private preferences: SoundPreferences = getDefaultSoundPreferences(this.availability);
  private context: AudioPlaybackContext = { ...INITIAL_CONTEXT };
  private controller = this.createController();
  private initialization: Promise<void> | null = null;
  private ready = false;
  private lifecycleId = 0;

  /** Configure the session once and apply any state received before loading finished. */
  initialize(): Promise<void> {
    if (this.initialization !== null) {
      return this.initialization;
    }

    const lifecycleId = this.lifecycleId;
    this.initialization = (async () => {
      try {
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
          shouldPlayInBackground: false,
          interruptionMode: 'mixWithOthers',
        });
      } catch (error) {
        // Audio is optional; a configuration failure must not block gameplay.
        console.warn('Failed to configure optional audio playback.', error);
      }

      if (lifecycleId !== this.lifecycleId) {
        return;
      }

      this.ready = true;
      this.applyState();
    })();

    return this.initialization;
  }

  setPreferences(preferences: SoundPreferences): void {
    this.preferences = preferences;
    if (this.ready) {
      this.controller.setPreferences(preferences);
    }
  }

  setContext(context: Pick<AudioPlaybackContext, 'screen' | 'phase'>): void {
    this.context = { ...this.context, ...context };
    if (this.ready) {
      this.controller.setContext(this.context);
    }
  }

  setAppActive(active: boolean): void {
    if (this.context.appActive === active) {
      return;
    }
    this.context = { ...this.context, appActive: active };
    if (this.ready) {
      this.controller.setContext(this.context);
    }
  }

  playEffect(effect: SoundEffectName): void {
    if (!this.ready) {
      return;
    }
    this.controller.playEffect(effect);
  }

  dispose(): void {
    this.lifecycleId += 1;
    this.controller.dispose();
    // Reset to silent defaults so a remount never resumes stale playback
    // before the persisted preferences finish loading.
    this.preferences = getDefaultSoundPreferences(this.availability);
    this.context = { ...INITIAL_CONTEXT };
    // Recreate so a Fast Refresh remount can initialize a clean session.
    this.controller = this.createController();
    this.initialization = null;
    this.ready = false;
  }

  private applyState(): void {
    this.controller.setPreferences(this.preferences);
    this.controller.setContext(this.context);
  }

  private createController(): AudioPlaybackController {
    return new AudioPlaybackController(
      new ExpoAudioAdapter(),
      this.availability,
      this.preferences,
      this.context,
    );
  }
}

export const audioService = new AudioService();

/** Stable RN-thread entry point for sound effects scheduled from worklets. */
export function playGameSoundEffect(effect: SoundEffectName): void {
  audioService.playEffect(effect);
}

/** Immediate phase update for collisions before the throttled HUD state lands. */
export function updateGameAudioPhase(phase: 'COLLIDED' | 'GAME_OVER'): void {
  audioService.setContext({ screen: 'game', phase });
}
