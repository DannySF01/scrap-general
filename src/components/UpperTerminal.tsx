import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../store/useGameStore";
import { ResourceCounter } from "./ResourceCounter";
import { Pause } from "lucide-react";

export default function UpperTerminal() {
  const {
    currentLevelId,
    wave,
    scrap,
    alloy,
    core,
    togglePause,
    enemies,
    lastSpawnTime,
  } = useGameStore();

  const aliveEnemies = enemies.filter((enemy) => enemy.hp > 0);

  const bossConfig = aliveEnemies.find(
    (enemy) =>
      enemy.type.includes("CRUSHER_PRIME") ||
      enemy.type.includes("NEXUS_GHOST"),
  );

  const [showBossHp, setShowBossHp] = useState(false);

  useEffect(() => {
    if (!bossConfig) {
      setShowBossHp(false);
      return;
    }

    setShowBossHp(false);

    const remainingDelay = Math.max(0, 5000 - (Date.now() - lastSpawnTime));

    const timeout = window.setTimeout(() => {
      setShowBossHp(true);
    }, remainingDelay);

    return () => window.clearTimeout(timeout);
  }, [bossConfig?.id, lastSpawnTime]);

  return (
    <div className="absolute top-0 inset-x-0 p-3 sm:p-4 flex justify-between items-start z-40 pointer-events-none font-mono select-none">
      {/* LEFT: SECTOR, WAVE AND SCRAP */}
      <div className="pointer-events-auto flex flex-col items-start">
        {/* Sector and wave information */}
        <div className="flex flex-col px-3 gap-1 py-2 bg-stone-950/40 border border-stone-800/50 rounded-md backdrop-blur-sm shadow-md">
          <span className="text-xs font-medium tracking-[0.2em] text-stone-400 uppercase">
            Sector {currentLevelId}
          </span>

          <span className="text-xl font-bold tracking-wider leading-none text-orange-500">
            WAVE {wave + 1}
          </span>

          <hr className="my-1 border-stone-800" />

          <div className="flex flex-col gap-1">
            <ResourceCounter
              label="Scrap"
              value={scrap}
              style="text-orange-400"
            />
            <ResourceCounter
              label="Alloy"
              value={alloy}
              style="text-purple-400"
            />
            <ResourceCounter label="Core" value={core} style="text-red-400" />
          </div>
        </div>
      </div>

      {/* CENTRE: BOSS HEALTH ONLY */}
      {bossConfig && showBossHp && (
        <BossHealthBar
          name={bossConfig.type.trim()}
          hp={bossConfig.hp}
          maxHp={bossConfig.maxHp}
        />
      )}

      {/* RIGHT: TIMER AND PAUSE */}
      <div className="pointer-events-auto flex items-start gap-3 py-1.5">
        <div className="flex flex-col text-right justify-center">
          <Countdown />
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={togglePause}
          className="p-2 border rounded-md flex items-center justify-center transition-all duration-200 cursor-pointer h-10 w-10 bg-stone-950/40 border-stone-800/60 text-stone-400 hover:text-white hover:border-stone-600"
        >
          <Pause size={16} fill="currentColor" />
        </motion.button>
      </div>
    </div>
  );
}

function Countdown() {
  const { waveTimeLeft } = useGameStore();

  const totalSecondsLeft = Math.ceil(waveTimeLeft / 1000);
  const formattedTime = `00:${totalSecondsLeft.toString().padStart(2, "0")}`;

  const isCritical = totalSecondsLeft <= 10;
  const isWarning = totalSecondsLeft <= 30;

  return (
    <>
      {waveTimeLeft > 0 ? (
        <>
          <span className="text-md font-bold text-orange-500/60 tracking-wide uppercase leading-none">
            TIME REMAINING
          </span>

          <div className="flex items-center justify-end leading-none">
            <span
              className={`text-2xl font-bold tracking-wide font-mono transition-colors ${
                isCritical
                  ? "text-red-500"
                  : isWarning
                    ? "text-orange-400"
                    : "text-slate-300"
              }`}
            >
              {formattedTime}
            </span>
          </div>
        </>
      ) : (
        // Display kill remaining enemies when time is up
        <div className="flex flex-col gap-1">
          <span className="text-md font-bold text-orange-500/60 tracking-wide uppercase leading-none">
            Objective Update
          </span>
          <span className="text-md font-bold text-slate-300 tracking-wide uppercase leading-none">
            KILL REMAINING ENEMIES
          </span>
        </div>
      )}
    </>
  );
}

const BossHealthBar = ({
  name,
  hp,
  maxHp,
}: {
  name: string;
  hp: number;
  maxHp: number;
}) => {
  const hpPercent = Math.max(0, Math.min(100, (hp / maxHp) * 100));

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 w-1/2 max-w-2xl z-100 pointer-events-none">
      <div className="mb-2 text-center">
        <h2 className="font-serif text-sm font-medium uppercase tracking-[0.18em] text-[#e5dfcf] drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)]">
          {name}
        </h2>
      </div>

      <div className="relative h-1.5 w-full bg-[#171614]/95 border border-[#776b50]/70 shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
        <div className="absolute inset-px bg-[#080807]" />

        <motion.div
          className="absolute inset-y-px left-px bg-linear-to-r from-[#791e1c] to-[#a52d27]"
          initial={false}
          animate={{ width: `${hpPercent}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />

        <div className="absolute top-0 left-0 right-0 h-px bg-[#c2a878]/25" />
      </div>

      <div className="relative flex justify-center mt-1">
        <div className="h-px w-1/3 bg-linear-to-r from-transparent via-[#9c855d]/60 to-transparent" />
      </div>
    </div>
  );
};
