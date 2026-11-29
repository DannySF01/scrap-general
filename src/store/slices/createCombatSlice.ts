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
  shieldActiveUntil: 0,
  shieldCooldownUntil: 0,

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
          type: type,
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

    // Check if turret is unlocked
    const blueprintKey = `${type}_BLUEPRINT`;
    const isTurretUnlocked = type === "SENTRY" || !!unlocks[blueprintKey];

    if (!isTurretUnlocked) return;

    set({ selectedTurretType: type });
  },

  setFiring: (isFiring: boolean) => set({ isFiring }),

  activateShield: () => {
    const now = Date.now();
    const { shieldCooldownUntil } = get();

    if (now < shieldCooldownUntil) return;

    set({
      shieldActiveUntil: now + 1500,
      shieldCooldownUntil: now + 6000,
    });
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
      shieldActive,
      dispatchVfx,
    } = get();
    const now = Date.now();

    let currentEnemies = [...enemies];
    let activeBullets = [...bullets];

    // Get selected turret template
    const turretTemplate = REGISTRY.TURRETS[selectedTurretType];
    if (!turretTemplate) return;

    // PLAYER SHOOTING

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

    // ENEMY SHOOTING

    const {
      enemies: enemiesAfterShooting,
      projectiles: spawnedEnemyProjectiles,
    } = updateEnemyShooting(currentEnemies, playerPos, now);

    currentEnemies = enemiesAfterShooting;

    let activeEnemyProjectiles: EnemyProjectile[] = [
      ...get().enemyProjectiles,
      ...spawnedEnemyProjectiles,
    ];

    // *** PLAYER PROJECTILE LOGIC *** //

    // Player Bullet movement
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

    // *** ENEMY PROJECTILES LOGIC *** //

    const enemyProjectileResult = updateEnemyProjectiles({
      projectiles: activeEnemyProjectiles,
      playerPos,
      dt,
    });

    const updatedEnemyProjectiles = enemyProjectileResult.projectiles;
    const enemyDamage = enemyProjectileResult.damage;

    // *** ENEMY DEATH LOGIC *** //
    const deathResult = resolveEnemyDeaths({
      enemies: currentEnemies,
      now,
      bonusScrapPayout: resolveStat("scrapFlat", 0, upgrades),
    });

    const survivingEnemies = deathResult.enemies;
    const totalScrapGained = deathResult.scrapGained;

    // *** SHIELD LOGIC *** //

    const finalDamage = shieldActive ? 0 : enemyDamage;

    set((state) => {
      const remainingHp = Math.max(0, state.hp - finalDamage);

      if (currentView === "LEVEL_REWARDS")
        return {
          enemies: [],
          bullets: [],
          enemyProjectiles: [],
          scrap: state.scrap + totalScrapGained,
          hp: remainingHp,
        };

      return {
        enemies: survivingEnemies,
        bullets: updatedBullets,
        enemyProjectiles: updatedEnemyProjectiles,
        scrap: state.scrap + totalScrapGained,
        hp: remainingHp,
      };
    });
  },
});
