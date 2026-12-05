import type { StateCreator } from "zustand";
import type {
  CombatSlice,
  Enemy,
  EnemyProjectile,
  Turret,
} from "../../types/game";
import type { GameState } from "../useGameStore";

import { REGISTRY } from "../../data/registry";
import { resolveStat } from "../../utils/stats";

import { updateEnemyShooting } from "../../systems/combat/enemyShooting";
import { updatePlayerShooting } from "../../systems/combat/playerShooting";
import { updatePlayerProjectiles } from "../../systems/combat/updatePlayerProjectiles";
import { updateEnemyProjectiles } from "../../systems/combat/updateEnemyProjectiles";
import { resolveEnemyDeaths } from "../../systems/combat/resolveEnemyDeaths";

import { updateCrusherPrime } from "../../systems/bosses/crusherPrime";
import { isBoss } from "../../systems/bosses/bossTypes";

export const createCombatSlice: StateCreator<GameState, [], [], CombatSlice> = (
  set,
  get,
) => ({
  turrets: [],
  playerPos: { x: 50, y: 80 },
  isFiring: false,
  bullets: [],
  lastShotTime: 0,
  selectedTurretType: "SENTRY",
  enemyProjectiles: [],
  shieldActive: false,

  dispatchVfx: (
    pos: Enemy["position"],
    type: "EXPLOSION" | "CRIT" | "BLOCKED" | "RICOCHET",
    turretTemplate?: Turret,
  ) => {
    const posX = pos?.x ?? 0;
    const posY = pos?.y ?? 0;

    window.dispatchEvent(
      new CustomEvent("spawnVfx", {
        detail: {
          id: Math.random(),
          type,
          pos: { x: posX, y: posY },
          radius: turretTemplate?.splashRadius || 0,
        },
      }),
    );
  },

  selectTurret: (type: Turret["type"]) => set({ selectedTurretType: type }),

  updatePlayerPos: (x: number, y: number) => set({ playerPos: { x, y } }),

  updateTurretType: (type: Turret["type"]) => {
    const { unlocks } = get();

    const blueprintKey = `${type}_BLUEPRINT`;
    const isTurretUnlocked = type === "SENTRY" || !!unlocks[blueprintKey];

    if (!isTurretUnlocked) return;

    set({ selectedTurretType: type });
  },

  setFiring: (isFiring: boolean) => set({ isFiring }),

  activateShield: () => {
    const { shield, status } = get();

    if (status !== "PLAYING" || shield <= 0) return;

    set({ shieldActive: true });
  },

  deactivateShield: () => {
    set({ shieldActive: false });
  },
  processCombat: (dt: number) => {
    const {
      playerPos,
      isFiring,
      lastShotTime,
      selectedTurretType,
      enemies,
      upgrades,
      bullets,
      abilityActive,
      currentView,
      dispatchVfx,
    } = get();

    const now = Date.now();

    let currentEnemies = [...enemies];
    let activeBullets = [...bullets];

    const turretTemplate = REGISTRY.TURRETS[selectedTurretType];

    if (!turretTemplate) return;

    // ==========================================
    // PLAYER SHOOTING
    // ==========================================

    const shootingResult = updatePlayerShooting({
      playerPos,
      selectedTurretType,
      upgrades,
      now,
      lastShotTime,
      isFiring,
      abilityActive,
    });

    activeBullets.push(...shootingResult.bullets);

    if (shootingResult.lastShotTime !== lastShotTime) {
      set({ lastShotTime: shootingResult.lastShotTime });
    }

    // ==========================================
    // NORMAL ENEMY SHOOTING
    // ==========================================

    const normalEnemies = currentEnemies.filter((enemy) => !isBoss(enemy.type));

    const bossEnemies = currentEnemies.filter((enemy) => isBoss(enemy.type));

    const normalShooting = updateEnemyShooting(normalEnemies, playerPos, now);

    // ==========================================
    // BOSS ATTACKS
    // ==========================================

    const bossAttackResult = updateCrusherPrime(
      bossEnemies,
      playerPos,
      now,
      abilityActive,
    );

    currentEnemies = [...normalShooting.enemies, ...bossAttackResult.enemies];

    // Combine normal and boss projectiles
    let activeEnemyProjectiles: EnemyProjectile[] = [
      ...get().enemyProjectiles,
      ...normalShooting.projectiles,
      ...bossAttackResult.projectiles,
    ];

    bossAttackResult.impactPositions.forEach((position) => {
      dispatchVfx(position, "EXPLOSION");
    });

    // ==========================================
    // PLAYER PROJECTILE LOGIC
    // ==========================================

    const playerProjectileResult = updatePlayerProjectiles({
      bullets: activeBullets,
      enemies: currentEnemies,
      playerUpgrades: upgrades,
      selectedTurretType,
      turretTemplate,
      now,
      dt,
      dispatchVfx,
    });

    currentEnemies = playerProjectileResult.enemies;

    const updatedBullets = playerProjectileResult.bullets;

    // ==========================================
    // ENEMY PROJECTILE LOGIC
    // ==========================================

    const enemyProjectileResult = updateEnemyProjectiles({
      projectiles: activeEnemyProjectiles,
      playerPos,
      dt,
    });

    const updatedEnemyProjectiles = enemyProjectileResult.projectiles;
    const enemyDamage = enemyProjectileResult.damage;

    // ==========================================
    // ENEMY DEATH LOGIC
    // ==========================================

    const deathResult = resolveEnemyDeaths({
      enemies: currentEnemies,
      now,
      bonusScrapPayout: resolveStat("scrapFlat", 0, upgrades),
    });

    const survivingEnemies = deathResult.enemies;
    const totalScrapGained = deathResult.scrapGained;

    // ==========================================
    // SHIELD LOGIC
    // ==========================================

    const incomingDamage = enemyDamage + bossAttackResult.damage;
    const shieldIsActive = get().shieldActive;
    const currentShield = get().shield;

    const shieldAbsorbed = shieldIsActive
      ? Math.min(currentShield, incomingDamage)
      : 0;

    const hpDamage = incomingDamage - shieldAbsorbed;
    const remainingShield = Math.max(0, currentShield - shieldAbsorbed);

    const shieldDepleted = shieldIsActive && remainingShield <= 0;

    // ==========================================
    // UPDATE STORE
    // ==========================================

    set((state) => {
      const remainingHp = Math.max(0, state.hp - hpDamage);

      if (currentView === "LEVEL_REWARDS") {
        return {
          enemies: [],
          bullets: [],
          enemyProjectiles: [],
          scrap: state.scrap + totalScrapGained,
          hp: remainingHp,
        };
      }

      if (remainingHp <= 0) {
        return {
          enemies: survivingEnemies,
          bullets: updatedBullets,
          enemyProjectiles: updatedEnemyProjectiles,
          scrap: state.scrap + totalScrapGained,
          hp: 0,
          status: "GAME_OVER",
        };
      }

      return {
        enemies: survivingEnemies,
        bullets: updatedBullets,
        enemyProjectiles: updatedEnemyProjectiles,
        scrap: state.scrap + totalScrapGained,
        hp: remainingHp,
        shield: remainingShield,
        shieldActive: shieldDepleted ? false : shieldIsActive,
      };
    });
  },
});
