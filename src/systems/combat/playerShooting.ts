import type { Bullet, Turret } from "../../types/game";
import { REGISTRY } from "../../data/registry";
import { resolveStat } from "../../utils/stats";

interface PlayerShootingParams {
  playerPos: { x: number; y: number };
  selectedTurretType: Turret["type"];
  upgrades: any;
  now: number;
  lastShotTime: number;
  isFiring: boolean;
  abilityActive: string[];
}

interface PlayerShootingResult {
  bullets: Bullet[];
  lastShotTime: number;
}

export function updatePlayerShooting({
  playerPos,
  selectedTurretType,
  upgrades,
  now,
  lastShotTime,
  isFiring,
  abilityActive,
}: PlayerShootingParams): PlayerShootingResult {
  const bullets: Bullet[] = [];

  if (!isFiring) {
    return { bullets, lastShotTime };
  }

  const turret = REGISTRY.TURRETS[selectedTurretType];
  if (!turret) return { bullets, lastShotTime };

  // Fire rate
  let fireRate = resolveStat("fireRate", turret.fireRate, upgrades);

  if (abilityActive.includes("OVERCLOCK")) {
    fireRate /= 2;
  }

  if (now - lastShotTime <= fireRate) {
    return { bullets, lastShotTime };
  }

  // Damage
  const baseDamage = resolveStat("damage", turret.damage, upgrades);

  const sentryBonus =
    selectedTurretType === "SENTRY"
      ? resolveStat("sentryDamage", 0, upgrades)
      : 0;

  // Critical hit
  const critChance = resolveStat("critChance", 0, upgrades);
  const isCrit = Math.random() < critChance;

  const finalDamage = isCrit
    ? (baseDamage + sentryBonus) * 2
    : baseDamage + sentryBonus;

  const bulletSpeed = 6;

  // Double shot
  const doubleShotChance = resolveStat("doubleShotChance", 0, upgrades);
  const triggersDoubleShot = Math.random() < doubleShotChance;

  if (selectedTurretType === "SHOTGUN") {
    const pelletCount = 6;

    const spawnShotgunBlast = (yOffset: number) => {
      for (let i = 0; i < pelletCount; i++) {
        const spreadFraction = i / (pelletCount - 1) - 0.5;
        const lateralDirX = spreadFraction * 0.9;

        bullets.push({
          id: crypto.randomUUID(),
          x: playerPos.x,
          y: playerPos.y + yOffset,
          dirX: lateralDirX,
          dirY: -1,
          damage: finalDamage,
          speed: bulletSpeed,
          isCrit,
          startY: playerPos.y + yOffset,
          maxDistanceY: turret.maxRange,
          isShotgunPellet: true,
        });
      }
    };

    spawnShotgunBlast(-2);

    if (triggersDoubleShot) {
      spawnShotgunBlast(-8);
    }
  } else {
    const spawnSingleShot = (yOffset: number) => {
      bullets.push({
        id: crypto.randomUUID(),
        x: playerPos.x,
        y: playerPos.y + yOffset,
        dirX: 0,
        dirY: -1,
        damage: finalDamage,
        speed: bulletSpeed,
        maxDistanceY: turret.maxRange,
        isCrit,
      });
    };

    spawnSingleShot(-2);

    if (triggersDoubleShot) {
      spawnSingleShot(-8);
    }
  }

  return {
    bullets,
    lastShotTime: now,
  };
}
