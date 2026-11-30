import type { StateCreator } from "zustand";
import type { GameState } from "../useGameStore";
import type { AbilityType, SystemSlice } from "../../types/game";
import { resolveStat } from "../../utils/stats";

export type MenuView =
  | "MAIN"
  | "MISSION_SELECT"
  | "LEVEL_REWARDS"
  | "TECH_TREE"
  | "MECH_BAY"
  | "SETTINGS";

export const createSystemSlice: StateCreator<GameState, [], [], SystemSlice> = (
  set,
  get,
) => ({
  status: "IDLE",
  currentView: "MAIN",
  scrap: 0,
  alloy: 0,
  core: 0,
  luck: 0,
  wave: 0,
  hp: 100,
  baseHp: 100,
  maxHp: 100,
  shield: 25,
  baseShield: 25,
  maxShield: 25,
  currentLevelId: "1-1",
  lastRegenTime: Date.now(),
  isEmergencyRepairSpent: false,

  setView: (view) => set({ currentView: view }),

  startGame: () => {
    set({ status: "PLAYING" });
    get().syncStats();
  },

  togglePause: () => {
    const { status } = get();
    if (status === "PLAYING") set({ status: "PAUSED" });
    else if (status === "PAUSED") set({ status: "PLAYING" });
  },

  restartGame: () => {
    set({
      status: "PLAYING",
      wave: 0,
      waveTimeLeft: 30000,
      turrets: [],
      enemies: [],
      enemyProjectiles: [],
      cooldowns: {} as Record<AbilityType, number>,
      isEmergencyRepairSpent: false,
    });
    get().syncStats();
  },

  quitGame: () =>
    set({
      status: "IDLE",
      currentView: "MAIN",
      turrets: [],
      enemies: [],
      enemyProjectiles: [],
      wave: 0,
      waveTimeLeft: 30000,
      cooldowns: {} as Record<AbilityType, number>,
      abilityActive: [],
      isEmergencyRepairSpent: false,
    }),

  resetGame: () =>
    set({
      currentLevelId: "1-1",
      completedLevels: [],
      wave: 0,
      turrets: [],
      enemies: [],
      cooldowns: {} as Record<AbilityType, number>,
      abilityActive: [],
      scrap: 0,
      alloy: 0,
      core: 0,
      luck: 0,
      hp: 100,
      baseHp: 100,
      maxHp: 100,
      shield: 25,
      baseShield: 25,
      maxShield: 25,
      upgrades: {},
      unlocks: {},
    }),

  syncStats: () => {
    const { upgrades, baseHp, baseShield } = get();

    const calculatedHp = resolveStat("maxHp", baseHp, upgrades);

    const calculatedShield = resolveStat("maxShield", baseShield, upgrades);

    set({
      maxHp: calculatedHp,
      hp: calculatedHp,
      shield: calculatedShield,
      maxShield: calculatedShield,
    });
  },
});
