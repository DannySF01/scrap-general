import type { Enemy, EnemyProjectile } from "../../types/game";
import { REGISTRY } from "../../data/registry";

interface PlayerPosition {
  x: number;
  y: number;
}

interface EnemyShootingResult {
  enemies: Enemy[];
  projectiles: EnemyProjectile[];
}

export function updateEnemyShooting(
  enemies: Enemy[],
  playerPos: PlayerPosition,
  now: number,
): EnemyShootingResult {
  const updatedEnemies = [...enemies];
  const projectiles: EnemyProjectile[] = [];

  for (let i = 0; i < updatedEnemies.length; i++) {
    const enemy = updatedEnemies[i];
    const config = REGISTRY.ENEMIES[enemy.type];

    if (!config || enemy.hp <= 0) continue;

    // Enemies that don't use ranged attacks
    if (enemy.type === "REGENERATOR" || enemy.type === "OVERLORD") {
      continue;
    }

    // Stunned enemies cannot attack
    if (enemy.stunnedAt && now < enemy.stunnedAt) {
      continue;
    }

    const enemyX = enemy.position?.x ?? 0;
    const enemyY = enemy.position?.y ?? 0;

    // Only attack after reaching the battlefield
    if (enemyY < 10) continue;

    // Calculate direction towards player
    const dx = playerPos.x - enemyX;
    const dy = playerPos.y - enemyY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) continue;

    // Attack cooldown
    if (now - (enemy.lastAttackAt ?? 0) < config.fireRate) {
      continue;
    }

    const dirX = dx / distance;
    const dirY = dy / distance;

    // Crusher Prime changes attack pattern at 50% HP
    const isCrusherPrime = enemy.type === "CRUSHER_PRIME";

    const crusherPrimePhase2 = isCrusherPrime && enemy.hp <= config.maxHp / 2;

    const burstCount = isCrusherPrime ? (crusherPrimePhase2 ? 5 : 3) : 1;

    const spread = 1 / burstCount;

    for (let shot = 0; shot < burstCount; shot++) {
      const angle = (shot - (burstCount - 1) / 2) * spread;

      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const rotatedX = dirX * cos - dirY * sin;
      const rotatedY = dirX * sin + dirY * cos;

      projectiles.push({
        id: crypto.randomUUID(),
        x: enemyX,
        y: enemyY,
        dirX: rotatedX,
        dirY: rotatedY,
        damage: config.damage,
        speed: 1,
        radius: config.projectileRadius,
        sourceType: enemy.type,
      });
    }

    // Update attack cooldown
    updatedEnemies[i] = {
      ...enemy,
      lastAttackAt: now,
    };
  }

  return {
    enemies: updatedEnemies,
    projectiles,
  };
}
