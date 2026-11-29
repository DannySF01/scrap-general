import type { Enemy } from "./game";

export interface Wave {
  allowedTypes: Enemy["type"][];
  spawnInterval: number;
}

export interface Reward {
  scrap?: number;
  alloy?: number;
  core?: number;
  bonus?: {
    name: string;
    description: string;
  };
}

export default interface LevelConfig {
  id: string;
  name: string;
  description: string;
  waves: Wave[];
  rewards: Reward;
}

export interface ChapterConfig {
  id: number;
  name: string;
  description: string;
  levels: LevelConfig[];
}
