import { useGameStore } from "../store/useGameStore";

export default function EnemyProjectiles() {
  const projectiles = useGameStore((state) => state.enemyProjectiles);

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {projectiles.map((projectile) => (
        <div
          key={projectile.id}
          className="absolute rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]"
          style={{
            left: `${projectile.x}%`,
            top: `${projectile.y}%`,
            width: `${projectile.radius * 2}px`,
            height: `${projectile.radius * 2}px`,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}
    </div>
  );
}
