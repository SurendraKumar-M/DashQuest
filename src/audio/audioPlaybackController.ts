import {
  shouldPlayBackgroundMusic,
  shouldPlaySoundEffect,
  type AudioPlaybackContext,
  type SoundAssetAvailability,
  type SoundEffectName,
  type SoundPreferences,
} from './soundSettings';

/** Thin playback surface so the controller can be verified without native modules. */
export interface AudioPlaybackAdapter {
  playMusic(): void;
  pauseMusic(): void;
  playEffect(effect: SoundEffectName): void;
  pauseEffects(): void;
  releaseAll(): void;
}

/**
 * Owns playback intent only. It never touches gameplay state and never creates
 * a player itself, so the native adapter can reuse one player per source.
 */
export class AudioPlaybackController {
  private preferences: SoundPreferences;
  private context: AudioPlaybackContext;
  private readonly availability: SoundAssetAvailability;
  private readonly adapter: AudioPlaybackAdapter;
  private musicActive = false;
  private disposed = false;

  constructor(
    adapter: AudioPlaybackAdapter,
    availability: SoundAssetAvailability,
    preferences: SoundPreferences,
    context: AudioPlaybackContext,
  ) {
    this.adapter = adapter;
    this.availability = availability;
    this.preferences = preferences;
    this.context = context;
  }

  setPreferences(preferences: SoundPreferences): void {
    if (this.disposed) {
      return;
    }
    this.preferences = preferences;
    this.syncMusic();
  }

  setContext(context: AudioPlaybackContext): void {
    if (this.disposed) {
      return;
    }
    const appWasActive = this.context.appActive;
    this.context = context;
    if (appWasActive && !context.appActive) {
      this.safeInvoke(() => this.adapter.pauseEffects());
    }
    this.syncMusic();
  }

  playEffect(effect: SoundEffectName): void {
    if (this.disposed) {
      return;
    }
    if (!shouldPlaySoundEffect(this.context, this.preferences, this.availability)) {
      return;
    }
    this.safeInvoke(() => this.adapter.playEffect(effect));
  }

  isMusicActive(): boolean {
    return this.musicActive;
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.musicActive = false;
    this.safeInvoke(() => this.adapter.releaseAll());
  }

  private syncMusic(): boolean {
    if (this.disposed) {
      return false;
    }

    const shouldPlay = shouldPlayBackgroundMusic(
      this.context,
      this.preferences,
      this.availability,
    );

    if (shouldPlay && !this.musicActive) {
      const started = this.safeInvoke(() => this.adapter.playMusic());
      this.musicActive = started;
      return started;
    }

    if (!shouldPlay && this.musicActive) {
      this.musicActive = false;
      this.safeInvoke(() => this.adapter.pauseMusic());
    }

    return this.musicActive;
  }

  /** Audio failures are contained; gameplay must keep running. */
  private safeInvoke(action: () => void): boolean {
    try {
      action();
      return true;
    } catch (error) {
      console.warn('Audio playback operation failed.', error);
      return false;
    }
  }
}
