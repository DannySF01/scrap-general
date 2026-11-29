import type { AbilityType } from "../types/game";
import { REGISTRY } from "../data/registry";
import { useGameStore } from "../store/useGameStore";
import { Lock } from "lucide-react";

interface ActionSlotProps {
  abilityId?: AbilityType;
  hotkey: number;
}

export default function ActionSlot({ abilityId, hotkey }: ActionSlotProps) {
  const { scrap, cooldowns, triggerAbility, abilityActive } = useGameStore();

  const cardStyle = `
    relative w-full aspect-[0.9/1] min-w-0
    rounded-sm border
    flex flex-col items-center justify-center
    overflow-hidden font-mono select-none
    transition-all duration-200
  `;

  if (!abilityId) {
    return (
      <div
        className={`
          ${cardStyle}
          border-stone-800/50
          bg-stone-950/30
          opacity-40
          pointer-events-none
        `}
      >
        <span
          className="
          absolute top-[5%] left-[5%]
          text-[clamp(0.4rem,0.5vw,0.7rem)]
          text-stone-600 font-bold
        "
        >
          Alt-{hotkey}
        </span>

        <Lock className="w-[18%] h-[18%] text-stone-700 shrink-0" />

        <span
          className="
          text-[clamp(0.4rem,0.48vw,0.65rem)]
          font-bold mt-[8%]
          text-stone-600 uppercase tracking-widest
        "
        >
          LOCKED
        </span>
      </div>
    );
  }

  const config = REGISTRY.ABILITIES[abilityId];
  const Icon = config.icon;

  const remainingTime = cooldowns[abilityId] || 0;
  const isAffordable = scrap >= config.cost;
  const isActive = abilityActive.find((a) => a === abilityId);

  const cooldownPercent = Math.min(
    100,
    Math.max(0, (remainingTime / config.cooldown) * 100),
  );

  const isOnCooldown = remainingTime > 0;
  const isLocked = isOnCooldown || !isAffordable;

  let statusStyle = `
    border-stone-800/70
    bg-stone-950/40
    text-stone-400
    hover:border-stone-600
    hover:bg-stone-900/60
    hover:text-stone-200
    cursor-pointer
    active:translate-y-0.5
    group
  `;

  if (isActive) {
    statusStyle = `
      border-orange-500/70
      bg-orange-500/10
      text-orange-400
      shadow-[inset_0_0_1.5rem_rgba(249,115,22,0.08)]
      group
    `;
  } else if (!isAffordable) {
    statusStyle = `
      border-stone-900/60
      bg-stone-950/30
      text-stone-600
      cursor-not-allowed
      opacity-60
      grayscale
      group
    `;
  } else if (isOnCooldown) {
    statusStyle = `
      border-stone-900/60
      bg-stone-950/40
      text-stone-500
      cursor-not-allowed
      group
    `;
  }

  return (
    <button
      disabled={isLocked}
      onClick={() => triggerAbility(abilityId)}
      className={`${cardStyle} ${statusStyle}`}
    >
      {/* SELECTED ACCENT */}
      {isActive && (
        <>
          <div className="absolute top-0 left-[8%] right-[8%] h-px bg-orange-500/80" />
          <div className="absolute bottom-0 left-[8%] right-[8%] h-px bg-orange-500/40" />
        </>
      )}

      {/* COOLDOWN FILL */}
      {isOnCooldown && (
        <div
          className="
            absolute bottom-0 left-0 w-full
            bg-orange-500/10
            pointer-events-none
            transition-all duration-100
          "
          style={{ height: `${cooldownPercent}%` }}
        />
      )}

      {/* HOTKEY */}
      <span
        className={`
          absolute top-[5%] left-[5%]
          text-[10px]
          font-bold font-mono
          px-[2%] py-[2%]
          rounded-2xs leading-tight z-20
          ${
            isActive
              ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
              : "bg-stone-900 text-stone-500 group-hover:text-stone-400"
          }
        `}
      >
        Alt-{hotkey}
      </span>

      {/* ABILITY ICON */}
      <div
        className={`
          relative z-10
          w-[28%] aspect-square
          flex items-center justify-center
          transition-colors
          ${
            isActive
              ? "text-orange-400"
              : isLocked
                ? "text-stone-600"
                : "text-stone-400 group-hover:text-orange-400"
          }
        `}
      >
        <Icon className="w-full h-full" strokeWidth={1.7} />
      </div>

      {/* ABILITY NAME */}
      <span
        className={`
          relative z-10
          max-w-[90%] truncate
          text-sm
          font-bold uppercase tracking-tight
          ${isActive ? "text-orange-300" : "text-stone-400"}
        `}
      >
        {config.type}
      </span>

      {/* Cooldown */}
      <span
        className={`
          absolute z-10
          text-[10px]
          bottom-1
          font-mono tracking-tight
          ${
            isActive
              ? "text-orange-500/80"
              : !isAffordable
                ? "text-rose-500/80 font-bold"
                : "text-stone-600 font-medium group-hover:text-stone-400"
          }
        `}
      >
        {config.cooldown / 1000} SEC
      </span>

      {/* COOLDOWN TIMER */}
      {isOnCooldown && (
        <div
          className="
          absolute inset-0 z-20
          flex items-center justify-center
          bg-stone-950/75
          pointer-events-none
        "
        >
          <span
            className="
            text-[clamp(0.6rem,0.8vw,1rem)]
            font-bold font-mono
            text-orange-400
          "
          >
            {(remainingTime / 1000).toFixed(0)}s
          </span>
        </div>
      )}

      {/* ACTIVE PULSE */}
      {isActive && (
        <div
          className="
          absolute inset-0
          bg-orange-500/5
          animate-pulse
          pointer-events-none z-0
        "
        />
      )}
    </button>
  );
}
