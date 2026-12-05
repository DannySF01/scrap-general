import type { AbilityType, Enemy, EnemyProjectile } from "../../types/game";
import { REGISTRY } from "../../data/registry";
import { GAME_HEIGHT, GAME_WIDTH } from "../../constants/game";

interface BossAttackResult {
  enemies: Enemy[];
  projectiles: EnemyProjectile[];
  damage: number;
  impactPositions: { x: number; y: number }[];
}

export function updateCrusherPrime(
  enemies: Enemy[],
  playerPos: { x: number; y: number },
  now: number,
  abilityActive: AbilityType[],
): BossAttackResult {
  const updatedEnemies = [...enemies];
  const projectiles: EnemyProjectile[] = [];
  const impactPositions: { x: number; y: number }[] = [];

  let damage = 0;

  if (abilityActive.includes("EMP")) {
    return {
      enemies: enemies.map((enemy) => ({
        ...enemy,
        bossAttack: undefined,
      })),
      projectiles: [],
      damage: 0,
      impactPositions: [],
    };
  }

  const config = REGISTRY.ENEMIES.CRUSHER_PRIME;

  if (!config) {
    return { enemies: updatedEnemies, projectiles, damage, impactPositions };
  }

  for (let i = 0; i < updatedEnemies.length; i++) {
    const enemy = updatedEnemies[i];

    if (enemy.type !== "CRUSHER_PRIME" || enemy.hp <= 0) {
      continue;
    }

    if (enemy.stunnedAt && now < enemy.stunnedAt) {
      continue;
    }

    const enemyX = enemy.position?.x ?? 50;
    const enemyY = enemy.position?.y ?? 0;

    if (enemyY < 10) continue;

    const phaseTwo = enemy.hp <= enemy.maxHp * 0.5;

    let nextEnemy = { ...enemy };

    // ==========================================
    // SIEGE CANNON (AREA ATTACK)
    // ==========================================

    if (nextEnemy.bossAttack) {
      if (now >= nextEnemy.bossAttack.impactAt) {
        const targetX = nextEnemy.bossAttack.targetX;
        const targetY = nextEnemy.bossAttack.targetY;

        // Convert blast radius from pixels to arena percentages
        const radiusX = (115 * 100) / GAME_WIDTH;
        const radiusY = (115 * 100) / GAME_HEIGHT;

        const dx = playerPos.x - targetX;
        const dy = playerPos.y - targetY;

        const normalizedDistance = Math.sqrt(
          (dx / (radiusX + 1)) ** 2 + (dy / (radiusY + 1)) ** 2,
        );

        if (normalizedDistance <= 1) {
          damage += config.damage * 2;
        }

        impactPositions.push({
          x: targetX,
          y: targetY,
        });

        nextEnemy = {
          ...nextEnemy,
          bossAttack: undefined,
        };
      }
    } else {
      const lastSiegeAt = nextEnemy.lastSiegeCannonAt ?? now;

      if (now - lastSiegeAt >= 5000) {
        nextEnemy = {
          ...nextEnemy,
          lastSiegeCannonAt: now,
          bossAttack: {
            type: "SIEGE_CANNON",
            targetX: playerPos.x,
            targetY: playerPos.y,
            impactAt: now + 1000,
          },
        };
      } else if (nextEnemy.lastSiegeCannonAt === undefined) {
        nextEnemy.lastSiegeCannonAt = now;
      }
    }

    // ==========================================
    // DEFAULT ATTACK (BARRAGE)
    // ==========================================

    const barrageCooldown = phaseTwo ? 2200 : 3500;

    if (now - (nextEnemy.lastAttackAt ?? 0) >= barrageCooldown) {
      const dx = playerPos.x - enemyX;
      const dy = playerPos.y - enemyY;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 0) {
        const dirX = dx / distance;
        const dirY = dy / distance;

        const shotCount = phaseTwo ? 6 : 3;
        const spread = phaseTwo ? 0.25 : 0.15;

        for (let shot = 0; shot < shotCount; shot++) {
          const angle = (shot - (shotCount - 1) / 2) * spread;

          const cos = Math.cos(angle);
          const sin = Math.sin(angle);

          projectiles.push({
            id: crypto.randomUUID(),
            x: enemyX,
            y: enemyY,
            dirX: dirX * cos - dirY * sin,
            dirY: dirX * sin + dirY * cos,
            damage: config.damage,
            speed: 1.1,
            radius: config.projectileRadius,
            sourceType: enemy.type,
          });
        }

        nextEnemy = {
          ...nextEnemy,
          lastAttackAt: now,
        };
      }
    }

    updatedEnemies[i] = nextEnemy;
  }

  return {
    enemies: updatedEnemies,
    projectiles,
    damage,
    impactPositions,
  };
}
