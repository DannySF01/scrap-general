import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "../store/useGameStore";
import { REGISTRY } from "../data/registry";
import ActionSlot from "./ActionSlot";
import { StatPanel } from "./StatPanel";
import { TurretHotbar } from "./TurretHotbar";
import { resolveStat } from "../utils/stats";

export default function CommandCenter() {
  const {
    unlocks,
    hp,
    maxHp,
    shield,
    maxShield,
    isEmergencyRepairSpent,
    upgrades,
  } = useGameStore();

  const [hoveredMetric, setHoveredMetric] = useState<"HEALTH" | "STATS" | null>(
    null,
  );

  const isEmergencyRepairUnlocked = upgrades["EMERGENCY_REPAIR"];
  const isNanoRepairUnlocked = upgrades["NANO_REPAIR"];

  const dmgMult = resolveStat("damage", 1, upgrades);
  const fireRateMult = 1 / resolveStat("fireRate", 1, upgrades);
  const critMult = resolveStat("critChance", 0, upgrades) * 100;
  const hpRegen = resolveStat("regenFlat", 0, upgrades);

  const unlockedAbilities = Object.entries(REGISTRY.ABILITIES).filter(
    ([key]) => unlocks[`${key}_BLUEPRINT`],
  );

  return (
    <div
      className="
      fixed inset-x-15 bottom-2 z-50
      flex justify-center
      pointer-events-none
      px-10
      select-none font-mono
    "
    >
      <div
        className="
        relative
        grid
        grid-cols-[2fr_1.5fr_2fr]
        items-stretch
        gap-4
        w-2/3
        p-4
        bg-[#090807]/95
        border border-stone-700/50
        rounded-md
        shadow-[0_0.75rem_3rem_rgba(0,0,0,0.75)]
        backdrop-blur-md
        pointer-events-auto
      "
      >
        {/* TOP ACCENT */}
        <div
          className="
          absolute top-0
          left-[5%] right-[5%]
          h-px
          bg-linear-to-r
          from-transparent via-orange-500/50 to-transparent
        "
        />

        {/* WEAPONS */}
        <div
          className="
          min-w-0 flex items-center
        "
        >
          <div className="w-full min-w-0">
            <TurretHotbar />
          </div>
        </div>

        {/* TANK STATUS */}
        <div
          className="
          min-w-0
          flex flex-col justify-center
          gap-2
          px-4
          border-x border-stone-800/80
        "
        >
          {/* INTEGRITY */}
          <div
            className="relative group cursor-help"
            onMouseEnter={() => setHoveredMetric("HEALTH")}
            onMouseLeave={() => setHoveredMetric(null)}
          >
            <AnimatePresence>
              {hoveredMetric === "HEALTH" && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="
                    absolute bottom-full left-1/2 -translate-x-1/2
                    mb-[1vh]
                    bg-[#100e0b] border border-stone-700
                    p-2
                    rounded shadow-2xl
                    flex flex-col gap-2
                    w-max max-w-[90vw]
                    z-50 pointer-events-none
                  "
                >
                  <div className="border-b border-stone-800 pb-2 text-[8px] font-bold uppercase tracking-[0.2em] text-orange-500">
                    Tank Integrity
                  </div>

                  <div className="flex justify-between gap-6 text-[8px] text-stone-400">
                    <span>MAX INTEGRITY</span>
                    <span className="text-stone-100">
                      {Math.ceil(hp)} / {maxHp} HP
                    </span>
                  </div>

                  {isNanoRepairUnlocked && (
                    <div className="flex justify-between gap-6 text-[8px] text-stone-400">
                      <span>NANO REPAIR</span>
                      <span className="text-emerald-400">
                        +{hpRegen} HP / 5s
                      </span>
                    </div>
                  )}

                  {isEmergencyRepairUnlocked && (
                    <div className="flex justify-between gap-6 text-[8px] text-stone-400">
                      <span>EMERGENCY REPAIR</span>
                      <span
                        className={
                          isEmergencyRepairSpent
                            ? "text-red-500"
                            : "text-emerald-400"
                        }
                      >
                        {isEmergencyRepairSpent ? "UNAVAILABLE" : "AVAILABLE"}
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* HEALTH BAR */}
            <div className="flex justify-between items-center mb-0.5">
              <span
                className="
                text-[10px]
                font-bold uppercase tracking-[0.16em]
                text-white
              "
              >
                Tank Integrity
              </span>

              <span className="text-[clamp(0.55rem,0.6vw,0.75rem)] font-bold text-stone-100">
                {Math.ceil(hp)}
                <span className="text-stone-500 ml-1">HP</span>
              </span>
            </div>

            <div
              className="
              h-2
              w-full bg-stone-900
              rounded-xs overflow-hidden
              border border-stone-800/80
            "
            >
              <div
                className="h-full bg-linear-to-r from-red-700 via-red-500 to-orange-400 transition-all duration-300"
                style={{
                  width: `${maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0}%`,
                }}
              />
            </div>

            {/* SHIELD BAR */}
            <div className="flex justify-between items-center mt-1.5 mb-0.5">
              <span
                className="
                 text-[10px]
                font-bold uppercase tracking-[0.16em]
                text-white
              "
              >
                Shield Integrity
              </span>

              <span className="text-[clamp(0.55rem,0.6vw,0.75rem)] font-bold text-stone-100">
                {Math.ceil(shield)}
                <span className="text-stone-500 ml-1">SP</span>
              </span>
            </div>

            <div
              className="
              h-2
              w-full bg-stone-900
              rounded-xs overflow-hidden
              border border-stone-800/80
            "
            >
              <div
                className="h-full bg-linear-to-r from-blue-700 via-blue-500 to-cyan-400 transition-all duration-300"
                style={{
                  width: `${maxShield > 0 ? Math.max(0, Math.min(100, (shield / maxShield) * 100)) : 0}%`,
                }}
              />
            </div>
          </div>

          {/* COMBAT STATS */}
          <div
            className="relative cursor-help border-t border-stone-800/70 pt-1"
            onMouseEnter={() => setHoveredMetric("STATS")}
            onMouseLeave={() => setHoveredMetric(null)}
          >
            <AnimatePresence>
              {hoveredMetric === "STATS" && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="
                    absolute bottom-full left-1/2 -translate-x-1/2
                    mb-[1vh]
                    bg-[#100e0b] border border-stone-700
                    p-2
                    rounded shadow-2xl
                    w-max max-w-[90vw]
                    z-50 pointer-events-none
                  "
                >
                  <div className="border-b border-stone-800 pb-2 text-[8px] font-bold uppercase tracking-[0.2em] text-orange-500">
                    Hardpoint Offense
                  </div>

                  <div className="flex flex-col gap-2 text-[8px] text-stone-400 pt-2">
                    <div className="flex justify-between gap-6">
                      <span>DAMAGE CAP</span>
                      <span className="text-stone-100">
                        x{dmgMult.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-6">
                      <span>FIRE CADENCE</span>
                      <span className="text-stone-100">
                        x{fireRateMult.toFixed(1)}/s
                      </span>
                    </div>
                    <div className="flex justify-between gap-6">
                      <span>CRIT INDEX</span>
                      <span className="text-stone-100">
                        {critMult.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <StatPanel />
          </div>
        </div>

        {/* ABILITIES */}
        <div
          className="
          min-w-0
          flex items-center justify-center
          gap-2
        "
        >
          {Array.from({ length: 4 }).map((_, i) => {
            const targetAbility = unlockedAbilities[i]?.[1];

            return (
              <div key={i} className="flex-1 min-w-0">
                <ActionSlot
                  abilityId={
                    targetAbility ? (targetAbility as any).type : undefined
                  }
                  hotkey={i + 1}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
