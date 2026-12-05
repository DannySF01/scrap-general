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

const BOSS_TYPES = ["CRUSHER_PRIME", "NEXUS_GHOST", "APOCALYPSE"] as const;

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

    // Bosses use their dedicated attack controller
    if ((BOSS_TYPES as readonly string[]).includes(enemy.type)) {
      continue;
    }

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

    const dx = playerPos.x - enemyX;
    const dy = playerPos.y - enemyY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) continue;

    // Attack cooldown
    if (now - (enemy.lastAttackAt ?? 0) < config.fireRate) {
      continue;
    }

    projectiles.push({
      id: crypto.randomUUID(),
      x: enemyX,
      y: enemyY,
      dirX: dx / distance,
      dirY: dy / distance,
      damage: config.damage,
      speed: 1,
      radius: config.projectileRadius,
      sourceType: enemy.type,
    });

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
