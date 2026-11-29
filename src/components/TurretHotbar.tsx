import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { REGISTRY } from "../data/registry";
import { useGameStore } from "../store/useGameStore";
import type { Turret } from "../types/game";
import { resolveStat } from "../utils/stats";
import { TURRET_SKINS } from "./TurretSkins";
import { Lock } from "lucide-react";

export function TurretHotbar() {
  const { selectedTurretType, selectTurret, unlocks, upgrades } =
    useGameStore();

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const unlockedTurrets = Object.entries(REGISTRY.TURRETS).filter(
    ([key]) => key === "SENTRY" || unlocks[`${key}_BLUEPRINT`],
  );

  return (
    <div className="w-full min-w-0">
      <div
        className="
        grid grid-cols-4
        gap-2
        w-full
      "
      >
        {Array.from({ length: 4 }).map((_, index) => {
          const turretData = unlockedTurrets[index];
          const hotkeyNumber = index + 1;

          // Locked slot
          if (!turretData) {
            return (
              <div
                key={`locked-slot-${index}`}
                className="
                  relative aspect-[0.9/1] min-w-0
                  rounded-sm border border-stone-800/50
                  bg-stone-950/30
                  flex flex-col justify-center items-center
                  select-none
                "
              >
                <span
                  className="
                  absolute top-[5%] left-[5%]
                  text-xs
                  font-bold font-mono
                  px-[5%] py-[2%]
                  rounded-2xs
                  bg-stone-900/60 text-stone-600
                "
                >
                  {hotkeyNumber}
                </span>

                <Lock className="w-[18%] h-[18%] text-stone-700/80 shrink-0" />

                <span
                  className="
                  text-xs
                  font-bold uppercase
                  text-stone-700 tracking-widest
                  mt-[8%]
                "
                >
                  LOCKED
                </span>
              </div>
            );
          }

          // Unlocked slot
          const [key, config] = turretData;
          const isSelected = selectedTurretType === key;
          const isCurrentHovered = hoveredKey === key;

          const damage = resolveStat(
            key.toLowerCase() + "Damage",
            config.damage,
            upgrades,
          );

          const fireRate = resolveStat(
            key.toLowerCase() + "FireRate",
            config.fireRate,
            upgrades,
          );

          const level = upgrades[key + "_DAMAGE"] || 0;

          const ActiveTurretIcon = TURRET_SKINS[key as Turret["type"]];

          return (
            <div
              key={key}
              className="relative min-w-0"
              onMouseEnter={() => setHoveredKey(key)}
              onMouseLeave={() => setHoveredKey(null)}
            >
              {/* Turret Tooltip */}
              <AnimatePresence>
                {isCurrentHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.1, ease: "easeOut" }}
                    className="
                      absolute bottom-full left-1/2
                      -translate-x-1/2 mb-[1vh]
                      bg-stone-950 border border-stone-800
                      p-2
                      rounded-sm shadow-xl
                      flex flex-col items-center gap-2
                      w-max 
                      z-50 pointer-events-none backdrop-blur-xs
                    "
                  >
                    <div className="flex items-center justify-between w-full gap-4 border-b border-stone-800 pb-2">
                      <span className="text-[10px] font-bold uppercase text-stone-200 tracking-widest">
                        {config.type}
                      </span>

                      <span className="text-[8px] font-bold bg-stone-900/60 px-1 py-0.5 border border-stone-800/40 text-orange-500/80 rounded-2xs">
                        LVL {level}
                      </span>
                    </div>

                    <div className="flex flex-col w-full text-left gap-2 font-mono text-[clamp(0.5rem,0.55vw,0.7rem)] font-bold tracking-wider">
                      <div className="flex justify-between gap-3">
                        <span className="text-stone-500">DAMAGE:</span>
                        <span className="text-stone-300">{damage}</span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className="text-stone-500">COOLDOWN:</span>
                        <span className="text-stone-400">
                          {(fireRate / 1000).toFixed(2)}s
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Weapon Card */}
              <button
                onClick={() => selectTurret(key as Turret["type"])}
                className={`
                  relative w-full aspect-[0.9/1]
                  rounded-sm border
                  transition-all duration-200
                  flex flex-col justify-center items-center
                  overflow-hidden select-none cursor-pointer
                  ${
                    isSelected
                      ? "border-orange-500/70 bg-orange-500/10 shadow-[inset_0_0_1.5rem_rgba(249,115,22,0.08)]"
                      : "border-stone-800/70 bg-stone-950/40 hover:border-stone-600 hover:bg-stone-900/50"
                  }
                `}
              >
                {/* Selected accent */}
                {isSelected && (
                  <>
                    <div className="absolute top-0 left-[8%] right-[8%] h-px bg-orange-500/80" />
                    <div className="absolute bottom-0 left-[8%] right-[8%] h-px bg-orange-500/40" />
                  </>
                )}

                {/* Hotkey */}
                <span
                  className={`
                    absolute top-[5%] left-[5%]
                    text-[10px]
                    font-bold font-mono
                    px-[5%] py-[2%]
                    rounded-2xs leading-tight
                    ${
                      isSelected
                        ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                        : "bg-stone-900 text-stone-500"
                    }
                  `}
                >
                  {hotkeyNumber}
                </span>

                {/* Turret Icon */}
                <div
                  className="
                  w-2/3 h-2/3
                  flex items-center justify-center
                  shrink-0 relative
                  filter brightness-[0.9] contrast-[1.2]
                  z-10
                "
                >
                  {ActiveTurretIcon && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <ActiveTurretIcon isIcon={true} />
                    </div>
                  )}
                </div>

                {/* Turret Type */}
                <span
                  className={`
                  absolute bottom-2
                  max-w-[90%] truncate
                  text-sm
                  font-semibold
                  uppercase
                  tracking-tight
                  leading-none z-20
                  ${isSelected ? "text-white" : "text-stone-500"}
                `}
                >
                  {config.type}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
