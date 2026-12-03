import { AUDIO_ASSETS, getSoundAssetAvailability } from '../src/audio/audioAssets';
import {
  AudioPlaybackController,
  type AudioPlaybackAdapter,
} from '../src/audio/audioPlaybackController';
import {
  getDefaultSoundPreferences,
  loadSoundPreferences,
  saveSoundPreferences,
  serializeToggle,
  shouldPlayBackgroundMusic,
  shouldPlaySoundEffect,
  STORAGE_KEY_MUSIC_ENABLED,
  STORAGE_KEY_SFX_ENABLED,
  toggleMusicPreference,
  toggleSfxPreference,
  type AudioPlaybackContext,
  type SoundAssetAvailability,
  type SoundPreferences,
  type SoundSettingsStorage,
} from '../src/audio/soundSettings';

const NO_ASSETS: SoundAssetAvailability = { music: false, sfx: false };
const WITH_ASSETS: SoundAssetAvailability = { music: true, sfx: true };
const ALL_ON: SoundPreferences = { musicEnabled: true, sfxEnabled: true };
const ALL_OFF: SoundPreferences = { musicEnabled: false, sfxEnabled: false };

const HOME: AudioPlaybackContext = { screen: 'home', phase: 'READY', appActive: true };
const RUNNING: AudioPlaybackContext = { screen: 'game', phase: 'RUNNING', appActive: true };

function createMemoryStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  const storage: SoundSettingsStorage = {
    getItem: async (key) => (data.has(key) ? (data.get(key) as string) : null),
    setItem: async (key, value) => {
      data.set(key, value);
    },
  };
  return { storage, data };
}

function createFailingStorage(): SoundSettingsStorage {
  return {
    getItem: async () => {
      throw new Error('read failed');
    },
    setItem: async () => {
      throw new Error('write failed');
    },
  };
}

function createMockAdapter() {
  const calls: string[] = [];
  const adapter: AudioPlaybackAdapter = {
    playMusic: () => calls.push('playMusic'),
    pauseMusic: () => calls.push('pauseMusic'),
    playEffect: (effect) => calls.push(`effect:${effect}`),
    pauseEffects: () => calls.push('pauseEffects'),
    releaseAll: () => calls.push('releaseAll'),
  };
  return { adapter, calls };
}

function createThrowingAdapter(): AudioPlaybackAdapter {
  return {
    playMusic: () => {
      throw new Error('native playback failed');
    },
    pauseMusic: () => {
      throw new Error('native pause failed');
    },
    playEffect: () => {
      throw new Error('native effect failed');
    },
    pauseEffects: () => {
      throw new Error('native effect pause failed');
    },
    releaseAll: () => {
      throw new Error('native release failed');
    },
  };
}

function verifyMusicDefault() {
  const registryAvailability = getSoundAssetAvailability(AUDIO_ASSETS);
  return (
    getDefaultSoundPreferences(NO_ASSETS).musicEnabled === false &&
    getDefaultSoundPreferences(WITH_ASSETS).musicEnabled === true &&
    registryAvailability.music === false
  );
}

function verifySfxDefault() {
  const registryAvailability = getSoundAssetAvailability(AUDIO_ASSETS);
  return (
    getDefaultSoundPreferences(NO_ASSETS).sfxEnabled === false &&
    getDefaultSoundPreferences(WITH_ASSETS).sfxEnabled === true &&
    registryAvailability.sfx === false
  );
}

async function verifyMusicPersistence() {
  const { storage, data } = createMemoryStorage();
  await saveSoundPreferences(storage, { musicEnabled: true, sfxEnabled: false });
  const loaded = await loadSoundPreferences(storage, NO_ASSETS);
  return (
    loaded.musicEnabled === true &&
    loaded.sfxEnabled === false &&
    data.get(STORAGE_KEY_MUSIC_ENABLED) === 'true' &&
    data.get(STORAGE_KEY_SFX_ENABLED) === 'false'
  );
}

async function verifySfxPersistence() {
  const { storage, data } = createMemoryStorage();
  await saveSoundPreferences(storage, { musicEnabled: false, sfxEnabled: true });
  const loaded = await loadSoundPreferences(storage, NO_ASSETS);
  return (
    loaded.musicEnabled === false &&
    loaded.sfxEnabled === true &&
    data.get(STORAGE_KEY_MUSIC_ENABLED) === 'false' &&
    data.get(STORAGE_KEY_SFX_ENABLED) === 'true'
  );
}

async function verifyIndependentToggles() {
  const musicOnly = toggleMusicPreference(ALL_ON);
  const sfxOnly = toggleSfxPreference(ALL_ON);

  const { storage } = createMemoryStorage();
  await saveSoundPreferences(storage, musicOnly);
  const musicLoaded = await loadSoundPreferences(storage, NO_ASSETS);

  await saveSoundPreferences(storage, sfxOnly);
  const sfxLoaded = await loadSoundPreferences(storage, NO_ASSETS);

  return (
    musicOnly.musicEnabled === false &&
    musicOnly.sfxEnabled === true &&
    sfxOnly.musicEnabled === true &&
    sfxOnly.sfxEnabled === false &&
    musicLoaded.musicEnabled === false &&
    musicLoaded.sfxEnabled === true &&
    sfxLoaded.musicEnabled === true &&
    sfxLoaded.sfxEnabled === false
  );
}

function verifyMusicDisabledNoPlayback() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(
    adapter,
    WITH_ASSETS,
    { musicEnabled: false, sfxEnabled: true },
    RUNNING,
  );
  controller.setContext(RUNNING);
  return calls.length === 0 && !controller.isMusicActive();
}

function verifySfxDisabledNoEffects() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(
    adapter,
    WITH_ASSETS,
    { musicEnabled: true, sfxEnabled: false },
    RUNNING,
  );
  controller.setContext(RUNNING);
  controller.playEffect('coin');
  controller.playEffect('collision');
  return !calls.some((call) => call.startsWith('effect:')) && calls.includes('playMusic');
}

function verifyPauseStopsMusic() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(adapter, WITH_ASSETS, ALL_ON, RUNNING);

  controller.setContext(RUNNING);
  const started = calls.filter((call) => call === 'playMusic').length === 1;

  controller.setContext({ ...RUNNING, phase: 'PAUSED' });
  const paused =
    calls.filter((call) => call === 'pauseMusic').length === 1 &&
    controller.isMusicActive() === false;

  controller.setContext({ ...RUNNING, phase: 'COLLIDED' });
  controller.setContext({ ...RUNNING, phase: 'GAME_OVER' });

  return started && paused && controller.isMusicActive() === false;
}

function verifyResumeMusicOnlyWhenEnabled() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(adapter, WITH_ASSETS, ALL_ON, RUNNING);

  controller.setContext(RUNNING);
  controller.setContext({ ...RUNNING, phase: 'PAUSED' });
  controller.setContext(RUNNING);
  const resumed = calls.filter((call) => call === 'playMusic').length === 2;

  controller.setPreferences({ musicEnabled: false, sfxEnabled: true });
  controller.setContext({ ...RUNNING, phase: 'PAUSED' });
  controller.setContext(RUNNING);
  const stayedSilent =
    calls.filter((call) => call === 'playMusic').length === 2 &&
    controller.isMusicActive() === false;

  controller.setPreferences(ALL_ON);
  const restored = calls.filter((call) => call === 'playMusic').length === 3;

  return resumed && stayedSilent && restored;
}

function verifyBackgroundStopsMusicAndEffects() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(adapter, WITH_ASSETS, ALL_ON, RUNNING);

  controller.setContext(RUNNING);
  controller.setContext({ ...RUNNING, appActive: false });
  controller.playEffect('coin');

  const pausedOnBackground =
    calls.filter((call) => call === 'pauseMusic').length === 1 &&
    calls.filter((call) => call === 'pauseEffects').length === 1 &&
    !calls.some((call) => call.startsWith('effect:'));

  controller.setContext(RUNNING);
  const resumed = calls.filter((call) => call === 'playMusic').length === 2;

  return pausedOnBackground && resumed;
}

function verifyMusicToggleStopsAndRestoresImmediately() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(adapter, WITH_ASSETS, ALL_ON, RUNNING);

  controller.setContext(RUNNING);
  controller.setPreferences({ musicEnabled: false, sfxEnabled: true });
  const stoppedImmediately =
    calls.filter((call) => call === 'pauseMusic').length === 1 &&
    controller.isMusicActive() === false;

  controller.setPreferences(ALL_ON);
  const restoredWithoutDuplicate =
    calls.filter((call) => call === 'playMusic').length === 2 &&
    controller.isMusicActive();

  return stoppedImmediately && restoredWithoutDuplicate;
}

async function verifyMissingAssetsAreSafe() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(adapter, NO_ASSETS, ALL_ON, RUNNING);

  controller.setContext(RUNNING);
  controller.playEffect('coin');
  controller.playEffect('gameOver');

  const noPlayback = calls.length === 0 && !controller.isMusicActive();
  const loaded = await loadSoundPreferences(createFailingStorage(), NO_ASSETS);
  const saved = await saveSoundPreferences(createFailingStorage(), ALL_ON);
  const safeDefaults =
    loaded.musicEnabled === false && loaded.sfxEnabled === false && saved === undefined;

  const throwingController = new AudioPlaybackController(
    createThrowingAdapter(),
    WITH_ASSETS,
    ALL_ON,
    RUNNING,
  );
  let threw = false;
  try {
    throwingController.setContext(RUNNING);
    throwingController.playEffect('coin');
    throwingController.dispose();
  } catch {
    threw = true;
  }

  return noPlayback && safeDefaults && threw === false;
}

function verifyDisposeCleansUp() {
  const { adapter, calls } = createMockAdapter();
  const controller = new AudioPlaybackController(adapter, WITH_ASSETS, ALL_ON, RUNNING);

  controller.setContext(RUNNING);
  const played = calls.includes('playMusic');

  controller.dispose();
  controller.dispose();
  controller.playEffect('coin');
  controller.setContext(RUNNING);

  const releasedOnce = calls.filter((call) => call === 'releaseAll').length === 1;
  const silentAfterDispose = !calls.some((call) => call.startsWith('effect:'));

  return played && releasedOnce && silentAfterDispose && controller.isMusicActive() === false;
}

function verifyPurePlaybackRules() {
  return (
    shouldPlayBackgroundMusic(HOME, ALL_ON, WITH_ASSETS) === true &&
    shouldPlayBackgroundMusic(RUNNING, ALL_ON, WITH_ASSETS) === true &&
    shouldPlayBackgroundMusic({ ...RUNNING, phase: 'PAUSED' }, ALL_ON, WITH_ASSETS) === false &&
    shouldPlayBackgroundMusic({ ...RUNNING, phase: 'GAME_OVER' }, ALL_ON, WITH_ASSETS) === false &&
    shouldPlayBackgroundMusic(HOME, ALL_OFF, WITH_ASSETS) === false &&
    shouldPlayBackgroundMusic(RUNNING, ALL_ON, NO_ASSETS) === false &&
    shouldPlayBackgroundMusic({ ...RUNNING, appActive: false }, ALL_ON, WITH_ASSETS) === false &&
    shouldPlaySoundEffect(RUNNING, { sfxEnabled: true }, { sfx: true }) === true &&
    shouldPlaySoundEffect(RUNNING, { sfxEnabled: false }, { sfx: true }) === false &&
    shouldPlaySoundEffect(RUNNING, { sfxEnabled: true }, { sfx: false }) === false &&
    shouldPlaySoundEffect({ appActive: false }, { sfxEnabled: true }, { sfx: true }) === false
  );
}

function verifySerialization() {
  return serializeToggle(true) === 'true' && serializeToggle(false) === 'false';
}

const cases: Array<[string, boolean | Promise<boolean>]> = [
  ['music defaults off without an asset and on with one', verifyMusicDefault()],
  ['SFX defaults off without assets and on with them', verifySfxDefault()],
  ['music preference persists', verifyMusicPersistence()],
  ['SFX preference persists', verifySfxPersistence()],
  ['music and SFX toggles are independent', verifyIndependentToggles()],
  ['music disabled means no music playback', verifyMusicDisabledNoPlayback()],
  ['SFX disabled means no effects', verifySfxDisabledNoEffects()],
  ['pause/collision/game over stop background music', verifyPauseStopsMusic()],
  ['resume restores music only when enabled', verifyResumeMusicOnlyWhenEnabled()],
  ['music toggle stops and restores playback immediately', verifyMusicToggleStopsAndRestoresImmediately()],
  ['backgrounding stops music and blocks effects', verifyBackgroundStopsMusicAndEffects()],
  ['missing assets and storage/audio failures are safe', verifyMissingAssetsAreSafe()],
  ['dispose releases audio and blocks later playback', verifyDisposeCleansUp()],
  ['pure playback rules match the lifecycle table', verifyPurePlaybackRules()],
  ['stored toggles serialize as true/false', verifySerialization()],
];

async function main() {
  let failed = 0;

  for (const [name, result] of cases) {
    const ok = await result;
    console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
    if (!ok) {
      failed += 1;
    }
  }

  if (failed > 0) {
    throw new Error(`${failed} audio verification(s) failed`);
  }
}

void main();
