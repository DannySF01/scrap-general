import type { BossAttackType, EnemyType } from "../types/game";

export interface BossConfig {
  attacks: BossAttackType[];
  phaseThresholds: number[];
}

export const BOSS_REGISTRY: Partial<Record<EnemyType, BossConfig>> = {
  CRUSHER_PRIME: {
    attacks: ["ARTILLERY_STRIKE", "EXPLOSIVE_BURST", "SHOCKWAVE"],
    phaseThresholds: [0.7, 0.35],
  },

  NEXUS_GHOST: {
    attacks: ["LASER_BEAM", "AIMED_BURST", "TELEPORT"],
    phaseThresholds: [0.7, 0.35],
  },

  OVERLORD: {
    attacks: ["PROJECTILE_SPREAD", "SUMMON_MINIONS", "SHIELD_PULSE"],
    phaseThresholds: [0.7, 0.35],
  },

  APEX_STALKER: {
    attacks: ["LOCK_ON_SHOT", "RAPID_BURST", "DASH_ATTACK"],
    phaseThresholds: [0.7, 0.35],
  },

  APOCALYPSE: {
    attacks: [
      "ARTILLERY_STRIKE",
      "LASER_BEAM",
      "PROJECTILE_SPREAD",
      "SUMMON_ELITES",
    ],
    phaseThresholds: [0.7, 0.35],
  },
};
