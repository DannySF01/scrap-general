import { AnimatePresence, motion } from "framer-motion";
import { Trophy, Coins, Cpu, Gem, ArrowRight, Check } from "lucide-react";
import type LevelConfig from "../types/levels";

interface LevelRewardsModalProps {
  isOpen: boolean;
  level: string;
  rewards: LevelConfig["rewards"];
  onContinue: () => void;
}

export default function LevelRewardsModal({
  isOpen,
  level,
  rewards,
  onContinue,
}: LevelRewardsModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="absolute inset-0 z-50 flex items-center justify-center
            bg-black/75 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative w-full max-w-md overflow-hidden
              border border-orange-500/30 bg-[#111315]
              shadow-[0_0_60px_rgba(249,115,22,0.12)]"
          >
            {/* Top accent */}
            <div
              className="h-1 w-full bg-linear-to-r
              from-transparent via-orange-500 to-transparent"
            />

            <div className="p-7">
              {/* Header */}
              <div className="flex flex-col items-center text-center">
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.15, type: "spring" }}
                  className="mb-4 flex h-16 w-16 items-center justify-center
                    border border-orange-500/40 bg-orange-500/10
                    text-orange-400"
                >
                  <Trophy size={30} />
                </motion.div>

                <span
                  className="text-[10px] font-bold tracking-[0.35em]
                  text-orange-500 uppercase"
                >
                  Mission Accomplished
                </span>

                <h2
                  className="mt-2 text-3xl font-black tracking-wider
                  text-white uppercase"
                >
                  Level Cleared
                </h2>

                <p className="mt-2 text-xs tracking-wider text-zinc-500">
                  LEVEL {level} COMPLETED
                </p>
              </div>

              {/* Divider */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-zinc-800" />
                <span
                  className="text-[9px] font-bold tracking-[0.25em]
                  text-zinc-600"
                >
                  REWARDS ACQUIRED
                </span>
                <div className="h-px flex-1 bg-zinc-800" />
              </div>

              {/* Rewards */}
              <div className="grid grid-flow-col gap-2">
                <RewardItem
                  icon={<Coins size={19} />}
                  label="SCRAP"
                  amount={rewards.scrap}
                />
                <RewardItem
                  icon={<Cpu size={19} />}
                  label="ALLOY"
                  amount={rewards.alloy}
                />
                <RewardItem
                  icon={<Gem size={19} />}
                  label="CORE"
                  amount={rewards.core}
                />
              </div>

              {/* Bonus */}
              {rewards.bonus && (
                <div
                  className="mt-4 border border-orange-500/20
                  bg-orange-500/5 p-4"
                >
                  <div className="flex items-center gap-2">
                    <Check size={15} className="text-orange-400" />
                    <span
                      className="text-[9px] font-bold tracking-widest
                      text-orange-400"
                    >
                      BONUS UNLOCKED
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-white">
                    {rewards.bonus.name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {rewards.bonus.description}
                  </p>
                </div>
              )}

              {/* Continue */}
              <button
                onClick={onContinue}
                className="mt-7 flex w-full items-center justify-center
                  gap-3 bg-orange-500 py-3.5 text-xs font-black
                  tracking-[0.2em] text-black transition
                  hover:bg-orange-400 active:scale-[0.98]"
              >
                CONTINUE
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function RewardItem({
  icon,
  label,
  amount,
}: {
  icon: React.ReactNode;
  label: string;
  amount: number | undefined;
}) {
  if (!amount) return null;
  return (
    <div
      className="flex flex-col items-center border border-zinc-800
      bg-white/2 px-2 py-4"
    >
      <div className="mb-2 text-orange-400">{icon}</div>
      <span className="text-lg font-black tabular-nums text-white">
        +{amount}
      </span>
      <span
        className="mt-1 text-[9px] font-bold tracking-widest
        text-zinc-500"
      >
        {label}
      </span>
    </div>
  );
}
