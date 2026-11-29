import { useEffect, useRef, type RefObject } from "react";
import { REGISTRY } from "../data/registry";
import type { Enemy } from "../types/game";
import { GAME_WIDTH, GAME_HEIGHT } from "../constants/game";

export function EnemyUnit({ enemy }: { enemy: Enemy }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hpBarContainerRef = useRef<HTMLDivElement>(null);
  const hpBarRef = useRef<HTMLDivElement>(null);
  const iconWrapperRef = useRef<HTMLDivElement>(null);
  const isDying = useRef(false);

  const config = REGISTRY.ENEMIES[enemy.type];

  const isBoss = enemy.type.includes("CRUSHER_PRIME");

  const now = Date.now();
  const isStunned = enemy.stunnedAt && now < enemy.stunnedAt + 5000;
  const isCorroded = enemy.meltedAt && now < enemy.meltedAt + 4000;

  const enemyPosX = enemy.position?.x ?? 0;
  const enemyPosY = enemy.position?.y ?? 0;
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!isDying.current) {
      const arenaWidth = el.parentElement?.clientWidth ?? GAME_WIDTH;

      const pixelX = (enemyPosX / 100) * arenaWidth;
      const pixelY = (enemyPosY / 100) * GAME_HEIGHT;

      el.style.transform = `translate3d(${pixelX}px, ${pixelY}px, 0) translate(-50%, -50%)`;
    }

    // Health bar
    if (hpBarRef.current && hpBarContainerRef.current && !isDying.current) {
      const hpPercent = Math.max(
        0,
        Math.min(100, (enemy.hp / enemy.maxHp) * 100),
      );

      hpBarRef.current.style.width = `${hpPercent}%`;
      hpBarContainerRef.current.style.opacity =
        enemy.hp < enemy.maxHp ? "1" : "0";
    }

    // Visual effects
    if (iconWrapperRef.current && !isDying.current) {
      if (isStunned) {
        iconWrapperRef.current.className =
          "transition-all duration-200 flex items-center justify-center w-full h-auto shrink-0 brightness-[1.3] contrast-[1.1] saturate-[0.2] text-cyan-500 animate-pulse";
      } else if (isCorroded) {
        iconWrapperRef.current.className =
          "transition-all duration-200 flex items-center justify-center w-full h-auto shrink-0 brightness-[1.15] contrast-[1.3] saturate-[1.3] text-emerald-300 hue-rotate-180";
      } else {
        iconWrapperRef.current.className =
          "transition-all duration-200 flex items-center justify-center w-full h-auto shrink-0 brightness-[1] contrast-[1] saturate-[1]";
      }
    }

    // Death animation
    if (enemy.hp <= 0 && !isDying.current) {
      isDying.current = true;

      if (hpBarContainerRef.current) {
        hpBarContainerRef.current.style.opacity = "0";
      }

      if (iconWrapperRef.current) {
        iconWrapperRef.current.style.opacity = "0";
      }

      for (let i = 0; i < 5; i++) {
        const spark = document.createElement("div");
        const angle = (i / 5) * Math.PI * 2;
        const velocity = Math.random() * 30 + 20;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;
        const size = Math.random() * 2.5 + 1.5;

        spark.className =
          "absolute bg-amber-500 rounded-full pointer-events-none z-30";

        spark.style.width = `${size}px`;
        spark.style.height = `${size}px`;
        spark.style.boxShadow = "0 0 3px #f59e0b";
        spark.style.left = "50%";
        spark.style.top = "50%";

        spark.style.transition =
          "transform 1.5s cubic-bezier(0.1, 0.8, 0.3, 1), opacity 1.5s ease-out";

        spark.style.transform = "translate3d(-50%, -50%, 0) scale(1)";

        el.appendChild(spark);

        requestAnimationFrame(() => {
          spark.style.transform = `translate3d(calc(-50% + ${tx}px), calc(-50% + ${ty}px), 0) scale(0.1)`;
          spark.style.opacity = "0";
        });
      }
    }
  }, [enemyPosX, enemyPosY, enemy.hp, enemy.maxHp, isStunned, isCorroded]);

  return (
    <div
      ref={containerRef}
      className="absolute will-change-transform flex flex-col items-center justify-center select-none pointer-events-none z-10"
      style={{
        left: 0,
        top: 0,
        transform: "translate3d(0px, 0px, 0) translate(-50%, -50%)",
      }}
    >
      {!isBoss && (
        <HpBar hpBarContainerRef={hpBarContainerRef} hpBarRef={hpBarRef} />
      )}

      <div
        ref={iconWrapperRef}
        className="transition-all duration-200 flex items-center justify-center w-full h-auto shrink-0 relative"
      >
        <img
          src={enemy.icon}
          alt={enemy.type}
          style={{
            width: `${config.size}px`,
            height: "auto",
          }}
          className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.9)] object-contain"
        />

        {isStunned && (
          <div className="absolute top-[75%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] border border-white z-20" />
        )}
      </div>
    </div>
  );
}

const HpBar = ({
  hpBarContainerRef,
  hpBarRef,
}: {
  hpBarContainerRef: RefObject<HTMLDivElement | null>;
  hpBarRef: RefObject<HTMLDivElement | null>;
}) => {
  return (
    <div
      ref={hpBarContainerRef}
      className="w-4 h-[1.5px] bg-slate-950/60 mb-1 rounded-full overflow-hidden opacity-0 transition-opacity duration-150 shrink-0"
    >
      <div
        ref={hpBarRef}
        className="bg-red-500 h-full"
        style={{ width: "100%" }}
      />
    </div>
  );
};
