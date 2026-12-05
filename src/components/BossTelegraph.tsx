import { useGameStore } from "../store/useGameStore";

export function BossTelegraph() {
  const enemies = useGameStore((state) => state.enemies);

  return (
    <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
      {enemies.map((enemy) => {
        const attack = enemy.bossAttack;

        if (!attack || attack.type !== "SIEGE_CANNON") {
          return null;
        }

        return (
          <div
            key={`${enemy.id}-${attack.impactAt}`}
            className="absolute"
            style={{
              left: `${attack.targetX}%`,
              top: `${attack.targetY}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            {/* Warning circle */}
            <div className="relative flex items-center justify-center w-56 h-56">
              <div className="absolute inset-0 rounded-full border border-red-500/80 bg-red-500/10 animate-pulse" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
