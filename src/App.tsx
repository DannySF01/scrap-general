import { Arena } from "./components/Arena";
import { useGameStore } from "./store/useGameStore";
import { useGameLoop } from "./hooks/useGameLoop";
import { GameOverlay } from "./components/GameOverlay";
import { useEffect, useState } from "react";
import { MainMenu } from "./components/MainMenu";
import { SettingsModal } from "./components/SettingsModal";
import { audioMixer } from "./utils/audio";
import { AnimatePresence, motion } from "framer-motion";
import LevelRewardsModal from "./components/LevelRewardsModal";
import { LEVELS_MANIFEST } from "./data/levels";

export default function App() {
  const {
    status,
    togglePause,
    masterVolume,
    ambientVolume,
    sfxVolume,
    currentView,
    currentLevelId,
    selectNextLevel,
  } = useGameStore();
  useGameLoop();

  const levelData = LEVELS_MANIFEST[currentLevelId];

  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    audioMixer.syncVolumes();
  }, [masterVolume, sfxVolume, ambientVolume]);

  useEffect(() => {
    if (status === "IDLE" && currentView === "MAIN") {
      audioMixer.startAmbient();
    } else {
      audioMixer.stopAmbient();
    }
  }, [status, currentView]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") e.preventDefault();

      switch (e.code) {
        case "Escape":
          if (status === "PLAYING" || status === "PAUSED") {
            togglePause();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status, togglePause]);

  return (
    <div className="h-screen w-screen mx-auto shadow-xl overflow-hidden relative font-mono">
      <AnimatePresence mode="wait">
        {!hasStarted ? (
          <motion.div
            key="global-splash"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            onClick={() => setHasStarted(true)}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="absolute inset-0 bg-stone-950 flex flex-col items-center justify-center cursor-pointer z-200 select-none"
          >
            <h1
              className="text-6xl font-black tracking-[0.24em] text-stone-100 uppercase leading-none mb-2 animate-pulse"
              style={{ animationDuration: "4s" }}
            >
              SCRAP{" "}
              <span className="text-orange-500 tracking-[0.22em]">GENERAL</span>
            </h1>
            <p
              className="text-[11px] text-stone-500 uppercase tracking-[0.3em] font-bold mt-12 animate-pulse"
              style={{ animationDuration: "1.5s" }}
            >
              - CLICK ANYWHERE TO START -
            </p>
          </motion.div>
        ) : (
          <motion.main
            key="game-shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0"
          >
            <Arena />
            <MainMenu />
            <GameOverlay />
            <LevelRewardsModal
              isOpen={currentView === "LEVEL_REWARDS"}
              level={currentLevelId.split("-")[1]}
              rewards={levelData.rewards}
              onContinue={selectNextLevel}
            />
            {status !== "PLAYING" && <SettingsModal />}
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
