import type { Enemy } from "../../types/game";

interface ResolveEnemyDeathsParams {
  enemies: Enemy[];
  now: number;
  bonusScrapPayout: number;
}

interface ResolveEnemyDeathsResult {
  enemies: Enemy[];
  scrapGained: number;
}

export function resolveEnemyDeaths({
  enemies,
  now,
  bonusScrapPayout,
}: ResolveEnemyDeathsParams): ResolveEnemyDeathsResult {
  const survivingEnemies: Enemy[] = [];
  let scrapGained = 0;

  for (const enemy of enemies) {
    // Keep living enemies unchanged.
    if (enemy.hp > 0) {
      survivingEnemies.push(enemy);
      continue;
    }

    // Record the moment the enemy first died.
    const destroyedAt = enemy.destroyedAt ?? now;

    // Award scrap only once.
    if (enemy.destroyedAt == null) {
      scrapGained += enemy.reward + bonusScrapPayout;
    }

    // Keep the dead enemy briefly for its death animation.
    if (now - destroyedAt < 500) {
      survivingEnemies.push({
        ...enemy,
        destroyedAt,
      });
    }
  }

  return {
    enemies: survivingEnemies,
    scrapGained,
  };
}
