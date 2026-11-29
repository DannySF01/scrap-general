import { useState } from "react";
import { useGameStore } from "../store/useGameStore";
import { Settings, X, Volume2, Plus, Minus } from "lucide-react";

export function SettingsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { masterVolume, sfxVolume, ambientVolume, setVolume } = useGameStore();

  // Helper function to step volume up or down safely between 0.0 and 1.0
  const adjustVolumeStep = (
    type: "master" | "sfx" | "ambient",
    currentVal: number,
    direction: "UP" | "DOWN",
  ) => {
    const step = 0.1;
    const newVal = direction === "UP" ? currentVal + step : currentVal - step;
    setVolume(type, Math.max(0, Math.min(1, newVal)));
  };

  return (
    <>
      {/* ⚙️ COMPACT GEAR TOGGLE BUTTON */}
      <button
        onClick={() => setIsOpen(true)}
        className="absolute top-4 right-4 z-101 p-2 bg-stone-900/40 border border-stone-800 text-stone-400 hover:border-stone-600 hover:text-stone-200 transition-all duration-150 rounded-sm cursor-pointer shadow-md active:translate-y-0.5 pointer-events-auto"
        title="Audio Settings"
      >
        <Settings size={13} />
      </button>

      {/* FLOATING POPUP OVERLAY */}
      {isOpen && (
        <div
          onMouseMove={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-102 font-mono select-none pointer-events-auto"
        >
          {/* CONTROL BOX CARD PANEL */}
          <div className="w-full max-w-sm border border-stone-900 bg-stone-950 p-6 rounded-sm shadow-2xl relative mx-4 pointer-events-auto">
            {/* CLOSE ACTION BUTTON */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-3 right-3 text-stone-600 hover:text-stone-400 cursor-pointer transition-colors pointer-events-auto"
            >
              <X size={14} />
            </button>

            {/* HEADER READOUT */}
            <div className="flex items-center gap-2 border-b border-stone-900/60 pb-3 mb-5 text-left">
              <Volume2 size={12} className="text-orange-500" />
              <span className="text-[10px] font-black text-stone-300 tracking-widest uppercase">
                Audio Configuration
              </span>
            </div>

            {/* STEP-BASED MIXER DECK GRID */}
            <div className="flex flex-col gap-5 w-full text-left">
              {/* CONTROL CHIPS 1: MASTER VOLUME */}
              <div className="flex items-center justify-between border-b border-stone-900/30 pb-2">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Master System
                  </span>
                  <span className="text-[8px] text-stone-500 font-mono">
                    {(masterVolume * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pointer-events-auto">
                  <button
                    onClick={() =>
                      adjustVolumeStep("master", masterVolume, "DOWN")
                    }
                    className="p-1 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-2xs cursor-pointer active:translate-y-0.5"
                  >
                    <Minus size={10} />
                  </button>
                  {/* Dynamic Progress Pip Matrix Blocks */}
                  <div className="flex gap-0.5 px-1 bg-stone-950 border border-stone-900 p-1 rounded-3xs">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-3 rounded-3xs transition-colors ${i < Math.round(masterVolume * 10) ? "bg-orange-500" : "bg-stone-900"}`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      adjustVolumeStep("master", masterVolume, "UP")
                    }
                    className="p-1 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-2xs cursor-pointer active:translate-y-0.5"
                  >
                    <Plus size={10} />
                  </button>
                </div>
              </div>

              {/* CONTROL CHIPS 2: SOUND EFFECTS */}
              <div className="flex items-center justify-between border-b border-stone-900/30 pb-2">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Sound Effects
                  </span>
                  <span className="text-[8px] text-stone-500 font-mono">
                    {(sfxVolume * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pointer-events-auto">
                  <button
                    onClick={() => adjustVolumeStep("sfx", sfxVolume, "DOWN")}
                    className="p-1 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-2xs cursor-pointer active:translate-y-0.5"
                  >
                    <Minus size={10} />
                  </button>
                  <div className="flex gap-0.5 px-1 bg-stone-950 border border-stone-900 p-1 rounded-3xs">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-3 rounded-3xs transition-colors ${i < Math.round(sfxVolume * 10) ? "bg-orange-500" : "bg-stone-900"}`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => adjustVolumeStep("sfx", sfxVolume, "UP")}
                    className="p-1 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-2xs cursor-pointer active:translate-y-0.5"
                  >
                    <Plus size={10} />
                  </button>
                </div>
              </div>

              {/* CONTROL CHIPS 3: AMBIENT HUM */}
              <div className="flex items-center justify-between border-b border-stone-900/30 pb-2">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Ambient Hum
                  </span>
                  <span className="text-[8px] text-stone-500 font-mono">
                    {(ambientVolume * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pointer-events-auto">
                  <button
                    onClick={() =>
                      adjustVolumeStep("ambient", ambientVolume, "DOWN")
                    }
                    className="p-1 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-2xs cursor-pointer active:translate-y-0.5"
                  >
                    <Minus size={10} />
                  </button>
                  <div className="flex gap-0.5 px-1 bg-stone-950 border border-stone-900 p-1 rounded-3xs">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-3 rounded-3xs transition-colors ${i < Math.round(ambientVolume * 10) ? "bg-orange-500" : "bg-stone-900"}`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      adjustVolumeStep("ambient", ambientVolume, "UP")
                    }
                    className="p-1 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-2xs cursor-pointer active:translate-y-0.5"
                  >
                    <Plus size={10} />
                  </button>
                </div>
              </div>
            </div>

            {/* CLOSE DIALOG ACTION DISMISS BUTTON */}
            <button
              onClick={() => setIsOpen(false)}
              className="w-full py-2.5 px-4 border border-stone-900 hover:border-stone-700 bg-stone-900/10 hover:bg-stone-900/20 text-stone-400 hover:text-stone-200 text-[9px] font-bold tracking-widest uppercase mt-6 rounded-sm transition-all duration-100 cursor-pointer active:translate-y-0.5 pointer-events-auto"
            >
              Apply System Parameters
            </button>
          </div>
        </div>
      )}
    </>
  );
}
