import type { Bullet, Enemy, Turret } from "../../types/game";
import type { GameState } from "../../store/useGameStore";
import { resolveStat } from "../../utils/stats";
import { isBoss } from "../bosses/bossTypes";

interface UpdatePlayerProjectilesParams {
  bullets: Bullet[];
  enemies: Enemy[];
  playerUpgrades: GameState["upgrades"];
  selectedTurretType: Turret["type"];
  turretTemplate: Turret;
  now: number;
  dt: number;
  dispatchVfx: (
    pos: Enemy["position"],
    type: "EXPLOSION" | "CRIT" | "BLOCKED" | "RICOCHET",
    turretTemplate?: Turret,
  ) => void;
}

interface UpdatePlayerProjectilesResult {
  bullets: Bullet[];
  enemies: Enemy[];
}

export function updatePlayerProjectiles({
  bullets,
  enemies,
  playerUpgrades,
  selectedTurretType,
  turretTemplate,
  now,
  dt,
  dispatchVfx,
}: UpdatePlayerProjectilesParams): UpdatePlayerProjectilesResult {
  const timeStepMultiplier = dt / 16.666;

  let currentEnemies = [...enemies];
  const updatedBullets: Bullet[] = [];

  for (const bullet of bullets) {
    const nextX =
      bullet.x + (bullet.dirX || 0) * bullet.speed * timeStepMultiplier;

    const nextY = bullet.y + bullet.dirY * bullet.speed * timeStepMultiplier;

    // Remove bullets outside the battlefield
    if (nextY < -2 || nextX < -5 || nextX > 105) {
      continue;
    }

    // Shotgun maximum range
    if (bullet.isShotgunPellet) {
      const startY = bullet.startY ?? bullet.y;
      const maxDistance =
        bullet.maxDistanceY ?? turretTemplate.maxRange ?? 999999;
      const distanceTravelledY = Math.abs(startY - nextY);

      if (distanceTravelledY >= maxDistance) {
        continue;
      }
    }

    // Find the first enemy hit by this bullet
    let hitEnemy: Enemy | null = null;

    for (const enemy of currentEnemies) {
      if (enemy.hp <= 0) continue;

      if (isBoss(enemy.type) && (enemy.position?.y ?? 0) < 10) {
        continue;
      }

      const enemyX = enemy.position?.x ?? 0;
      const enemyY = enemy.position?.y ?? 0;

      const dx = enemyX - nextX;
      const dy = enemyY - nextY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 3) {
        hitEnemy = enemy;
        break;
      }
    }

    if (!hitEnemy) {
      updatedBullets.push({
        ...bullet,
        x: nextX,
        y: nextY,
      });
      continue;
    }

    // Shielder has a 20% chance to block the hit
    if (hitEnemy.type === "SHIELDER" && Math.random() < 0.2) {
      dispatchVfx(hitEnemy.position, "BLOCKED");
      continue;
    }

    const acidChance = resolveStat("acidChance", 0, playerUpgrades);
    const triggersAcid = Math.random() < acidChance;

    // Splash damage
    if (turretTemplate.splashRadius) {
      dispatchVfx(hitEnemy.position, "EXPLOSION", turretTemplate);

      currentEnemies = currentEnemies.map((enemy) => {
        const enemyX = enemy.position?.x ?? 0;
        const enemyY = enemy.position?.y ?? 0;

        const hitX = hitEnemy!.position?.x ?? 0;
        const hitY = hitEnemy!.position?.y ?? 0;

        const dx = enemyX - hitX;
        const dy = enemyY - hitY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance <= (turretTemplate.splashRadius ?? 0)
          ? { ...enemy, hp: enemy.hp - bullet.damage }
          : enemy;
      });
    } else {
      // Direct damage, stun and corrosion
      currentEnemies = currentEnemies.map((enemy) => {
        if (enemy.id !== hitEnemy!.id) return enemy;

        const stunTimestamp =
          bullet.isCrit && selectedTurretType === "SNIPER"
            ? now + 5000
            : enemy.stunnedAt;

        const isCurrentlyCorroded =
          enemy.meltedAt && now < enemy.meltedAt + 4000;

        const acidDamage = 0.2;
        const acidTimestamp = triggersAcid ? now + 4000 : enemy.meltedAt;

        const damageMultiplier = isCurrentlyCorroded ? 1 + acidDamage : 1;

        const computedDamage = bullet.damage * damageMultiplier;

        return {
          ...enemy,
          hp: enemy.hp - computedDamage,
          stunnedAt: stunTimestamp,
          meltedAt: acidTimestamp,
        };
      });
    }

    if (bullet.isCrit) {
      dispatchVfx(hitEnemy.position, "CRIT");
    }

    // Ricochet
    const ricochetChance = resolveStat("ricochetChance", 0, playerUpgrades);

    const canBounce =
      ricochetChance > 0 &&
      Math.random() < ricochetChance &&
      !hitEnemy.hasBulletBounced;

    if (canBounce) {
      let closestSecondaryEnemy: Enemy | null = null;
      let shortestDistance = 99999;

      for (const potentialTarget of currentEnemies) {
        if (potentialTarget.id === hitEnemy.id || potentialTarget.hp <= 0) {
          continue;
        }

        const targetX = potentialTarget.position?.x ?? 0;
        const targetY = potentialTarget.position?.y ?? 0;

        const hitX = hitEnemy.position?.x ?? 0;
        const hitY = hitEnemy.position?.y ?? 0;

        const dx = targetX - hitX;
        const dy = targetY - hitY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < shortestDistance && distance < 25) {
          shortestDistance = distance;
          closestSecondaryEnemy = potentialTarget;
        }
      }

      if (closestSecondaryEnemy) {
        const targetX = closestSecondaryEnemy.position?.x ?? 0;
        const targetY = closestSecondaryEnemy.position?.y ?? 0;

        const dx = targetX - nextX;
        const dy = targetY - nextY;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
          dispatchVfx(hitEnemy.position, "RICOCHET");

          updatedBullets.push({
            ...bullet,
            x: nextX,
            y: nextY,
            dirX: dx / distance,
            dirY: dy / distance,
            hasBulletBounced: true,
          });

          continue;
        }
      }
    }

    // Destroy bullet after a normal hit
  }

  return {
    bullets: updatedBullets,
    enemies: currentEnemies,
  };
}
