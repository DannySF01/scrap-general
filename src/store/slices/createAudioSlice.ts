import type { StateCreator } from "zustand";
import type { GameState } from "../useGameStore";
import type { AudioSlice } from "../../types/game";

export const createAudioSlice: StateCreator<GameState, [], [], AudioSlice> = (
  set,
) => ({
  masterVolume: 1,
  sfxVolume: 0.2,
  ambientVolume: 0.1,
  setVolume: (type, value) => {
    const safeValue = Math.max(0, Math.min(1, value));

    set((state) => {
      if (type === "master") {
        return { ...state, masterVolume: safeValue };
      }
      if (type === "sfx") {
        return { ...state, sfxVolume: safeValue };
      }
      if (type === "ambient") {
        return { ...state, ambientVolume: safeValue };
      }
      return state;
    });
  },
});
