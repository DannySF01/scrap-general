import { useGameStore } from "../store/useGameStore";

const SFX_MANIFEST = {
  AMBIENT: "./src/assets/audio/ambient.wav",
  BACK: "./src/assets/audio/back.wav",
  CLICK: "./src/assets/audio/click.wav",
  HOVER: "./src/assets/audio/hover.wav",
  LOCKED: "./src/assets/audio/locked.wav",
  START: "./src/assets/audio/start.wav",
  TRANSITION: "./src/assets/audio/transition.wav",
};

let globalAmbientAudio: HTMLAudioElement | null = null;

const { ambientVolume, sfxVolume, masterVolume } = useGameStore.getState();

export const audioMixer = {
  playSFX: (type: keyof typeof SFX_MANIFEST) => {
    try {
      const audio = new Audio(SFX_MANIFEST[type]);
      audio.volume = sfxVolume * masterVolume;
      audio.play().catch(() => {});
    } catch (e) {
      console.warn("Audio playback blocked:", e);
    }
  },

  startAmbient: () => {
    if (globalAmbientAudio) return;
    try {
      globalAmbientAudio = new Audio(SFX_MANIFEST.AMBIENT);
      globalAmbientAudio.loop = true;
      globalAmbientAudio.volume = ambientVolume * masterVolume;
      globalAmbientAudio.play().catch(() => {});
    } catch (e) {
      console.warn("Ambient blocked:", e);
    }
  },

  stopAmbient: () => {
    if (globalAmbientAudio) {
      globalAmbientAudio.pause();
      globalAmbientAudio = null;
    }
  },

  syncVolumes: () => {
    if (globalAmbientAudio) {
      globalAmbientAudio.volume = ambientVolume * masterVolume;
    }
  },
};
