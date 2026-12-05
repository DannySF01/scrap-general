import type { LucideIcon } from "lucide-react";
import type { MenuView } from "../store/slices/createSystemSlice";

export type GameStatus = "IDLE" | "PLAYING" | "PAUSED" | "GAME_OVER";
export type Rarity = "COMMON" | "RARE" | "EPIC" | "LEGENDARY";
export type TurretType = "SENTRY" | "SNIPER" | "SHOTGUN" | "ROCKET";
export type EnemyType =
  | "MINION"
  | "ARMORED_MINION"
  | "REGENERATOR"
  | "SHIELDER"
  | "APEX_STALKER"
  | "OVERSHIELD_TITAN"
  | "CRUSHER_PRIME"
  | "OVERLORD"
  | "NEXUS_GHOST"
  | "APOCALYPSE";
export type AbilityType = "EMP" | "REPAIR" | "OVERCLOCK" | "NAPALM";

export interface Blueprint {
  id: string;
  tab: "TURRETS" | "EXPANSIONS" | "ABILITIES";
  title: string;
  description: string;
  maxLevel?: number;
  source: "SCRAP" | "MATERIAL_DROP" | "MISSION_REWARD" | "STORE";
  cost: {
    scrap?: number;
    alloy?: number;
    core?: number;
  };
  modifiers?: Record<string, number>;
}

export interface Ability {
  id: string;
  type: AbilityType;
  cooldown: number;
  duration: number;
  color: string;
  icon: LucideIcon;
}

export interface Upgrade {
  id: string;
  category: string;
  name: string;
  description: string;
  maxLevel: number;
  tier: number;
  cost: { scrap: number };
  icon: LucideIcon;
  requires?: string[];
  modifiers?: Record<string, number>;
}

export interface Turret {
  id: string;
  type: TurretType;
  level?: number;
  damage: number;
  fireRate: number;
  lastShot?: number;
  splashRadius?: number;
  maxRange?: number;
  lastTargetPos?: { x: number; y: number } | null;
}

export interface Bullet {
  id: string;
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  damage: number;
  speed: number;
  isCrit: boolean;
  isShotgunPellet?: boolean;
  startY?: number;
  maxDistanceY?: number;
  hasBulletBounced?: boolean;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  hp: number;
  maxHp: number;
  damage: number;
  fireRate: number;
  projectileRadius: number;
  speed: number;
  position?: { x: number; y: number };
  reward: number;
  spawnChance: number;
  icon: string;
  size: number;
  lastSpawn?: number;
  destroyedAt?: number;
  stunnedAt?: number;
  meltedAt?: number;
  hasBulletBounced?: boolean;
  lastAttackAt?: number;
  bossState?: BossState;
  lastSiegeCannonAt?: number;
  bossAttack?: BossAttackTelegraph;
}

export type BossAttackType =
  | "ARTILLERY_STRIKE"
  | "EXPLOSIVE_BURST"
  | "SHOCKWAVE"
  | "LASER_BEAM"
  | "AIMED_BURST"
  | "TELEPORT"
  | "PROJECTILE_SPREAD"
  | "SUMMON_MINIONS"
  | "SHIELD_PULSE"
  | "LOCK_ON_SHOT"
  | "RAPID_BURST"
  | "DASH_ATTACK"
  | "SUMMON_ELITES";

export type BossPhase = 1 | 2 | 3;

export interface BossAttackState {
  type: BossAttackType;
  startedAt: number;
  telegraphDuration: number;
  isExecuting: boolean;
}

export interface BossState {
  phase: BossPhase;
  currentAttack: BossAttackState | null;
  attackCooldowns: Partial<Record<BossAttackType, number>>;
}

export interface BossAttackTelegraph {
  type: "SIEGE_CANNON";
  targetX: number;
  targetY: number;
  impactAt: number;
}

export interface EnemyProjectile {
  id: string;
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  damage: number;
  speed: number;
  radius: number;
  sourceType: EnemyType;
}

export interface ScrapDrop {
  id: string;
  rarity: Rarity;
  value: number;
  x: number;
  y: number;
  isCollected: boolean;
}

export interface SystemSlice {
  status: GameStatus;
  scrap: number;
  alloy: number;
  core: number;
  luck: number;
  wave: number;
  hp: number;
  baseHp: number;
  maxHp: number;
  shield: number;
  baseShield: number;
  maxShield: number;
  currentView: MenuView;
  currentLevelId: string;
  lastRegenTime: number;
  isEmergencyRepairSpent: boolean;

  setView: (view: MenuView) => void;
  startGame: () => void;
  togglePause: () => void;
  restartGame: () => void;
  resetGame: () => void;
  quitGame: () => void;
  syncStats: () => void;
}

export interface CombatSlice {
  turrets: Turret[];
  playerPos: { x: number; y: number };
  isFiring: boolean;
  bullets: Bullet[];
  lastShotTime: number;
  selectedTurretType: Turret["type"];
  enemyProjectiles: EnemyProjectile[];
  shieldActive: boolean;
  shieldActiveUntil: number;
  shieldCooldownUntil: number;
  selectTurret: (type: Turret["type"]) => void;
  processCombat: (dt: number) => void;
  dispatchVfx: (
    pos: Enemy["position"],
    type: "EXPLOSION" | "CRIT" | "BLOCKED" | "RICOCHET",
    turretTemplate?: any,
  ) => void;
  updatePlayerPos: (x: number, y: number) => void;
  updateTurretType: (type: Turret["type"]) => void;
  setFiring: (isFiring: boolean) => void;
  activateShield: () => void;
}

export interface EnemySlice {
  enemies: Enemy[];
  lastSpawnTime: number;
  waveTimeLeft: number;

  spawnEnemies: () => void;
  tickEnemies: (dt: number) => void;
  selectLevel: (id: string) => void;
  selectNextLevel: () => void;
}

export interface AbilitySlice {
  abilityActive: AbilityType[] | [];
  cooldowns: Record<AbilityType, number>;

  triggerAbility: (type: AbilityType) => void;
  tickCooldowns: (dt: number) => void;
}

export interface MetaSlice {
  upgrades: Record<string, number>;
  unlocks: Record<string, boolean>;
  completedLevels: string[];
  purchaseUpgrade: (id: string, blueprintCosts: Blueprint["cost"]) => void;
  purchaseUnlock: (id: string) => void;
  markLevelCompleted: (levelId: string) => void;
}

export interface AudioSlice {
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  setVolume: (type: "master" | "sfx" | "ambient", value: number) => void;
}
