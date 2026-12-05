import type { EnemyType } from "../../types/game";

export const BOSS_TYPES: EnemyType[] = [
  "CRUSHER_PRIME",
  "OVERLORD",
  "NEXUS_GHOST",
  "APEX_STALKER",
  "APOCALYPSE",
];

export const isBoss = (type: EnemyType) => BOSS_TYPES.includes(type);
