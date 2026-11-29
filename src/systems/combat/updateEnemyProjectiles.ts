import { GAME_HEIGHT, GAME_WIDTH } from "../../constants/game";
import type { EnemyProjectile } from "../../types/game";

interface UpdateEnemyProjectilesParams {
  projectiles: EnemyProjectile[];
  playerPos: { x: number; y: number };
  dt: number;
}

interface UpdateEnemyProjectilesResult {
  projectiles: EnemyProjectile[];
  damage: number;
}

export function updateEnemyProjectiles({
  projectiles,
  playerPos,
  dt,
}: UpdateEnemyProjectilesParams): UpdateEnemyProjectilesResult {
  const updatedProjectiles: EnemyProjectile[] = [];
  let damage = 0;

  const timeStepMultiplier = dt / 16.666;
  const playerHitRadius = 1;

  for (const projectile of projectiles) {
    const nextX =
      projectile.x + projectile.dirX * projectile.speed * timeStepMultiplier;

    const nextY =
      projectile.y + projectile.dirY * projectile.speed * timeStepMultiplier;

    // Remove projectiles outside the battlefield
    if (nextX < -5 || nextX > 105 || nextY < -10 || nextY > 110) {
      continue;
    }

    // Check collision with player
    const dx = playerPos.x - nextX;
    const dy = playerPos.y - nextY;

    // Convert projectile radius from pixels to arena percentage units
    const projectileRadiusX = (projectile.radius * 2 * 100) / GAME_WIDTH;

    const projectileRadiusY = (projectile.radius * 2 * 100) / GAME_HEIGHT;

    // Elliptical collision check
    const normalizedDistance = Math.sqrt(
      (dx / (playerHitRadius + projectileRadiusX)) ** 2 +
        (dy / (playerHitRadius + projectileRadiusY)) ** 2,
    );

    if (normalizedDistance <= 1) {
      damage += projectile.damage;
      continue;
    }

    updatedProjectiles.push({
      ...projectile,
      x: nextX,
      y: nextY,
    });
  }

  return {
    projectiles: updatedProjectiles,
    damage,
  };
}
