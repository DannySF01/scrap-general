import { useState } from "react";
import { useGameStore } from "../store/useGameStore";
import {
  Settings,
  X,
  Volume2,
  Plus,
  Minus,
  Monitor,
  Check,
} from "lucide-react";

type SettingsTab = "AUDIO" | "DISPLAY";

type GameScale = 75 | 85 | 95 | 100;

const GAME_SCALES: {
  value: GameScale;
  label: string;
  description: string;
}[] = [
  { value: 75, label: "75%", description: "Compact" },
  { value: 85, label: "85%", description: "Small" },
  { value: 95, label: "95%", description: "Large" },
  { value: 100, label: "100%", description: "Maximum fit" },
];

function getSavedGameScale(): GameScale {
  const saved = Number(localStorage.getItem("game-scale"));

  return GAME_SCALES.some((item) => item.value === saved)
    ? (saved as GameScale)
    : 100;
}

interface VolumeControlProps {
  label: string;
  value: number;
  type: "master" | "sfx" | "ambient";
  onAdjust: (
    type: "master" | "sfx" | "ambient",
    value: number,
    direction: "UP" | "DOWN",
  ) => void;
}

function VolumeControl({ label, value, type, onAdjust }: VolumeControlProps) {
  return (
    <div className="flex items-center justify-between border-b border-stone-900/50 pb-4">
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
          {label}
        </span>
        <span className="text-[9px] text-stone-600 font-mono">
          {(value * 100).toFixed(0)}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onAdjust(type, value, "DOWN")}
          className="p-1.5 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-sm cursor-pointer active:translate-y-0.5"
        >
          <Minus size={11} />
        </button>

        <div className="flex gap-0.5 px-1.5 bg-stone-950 border border-stone-900 p-1.5 rounded-sm">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-3 rounded-[1px] transition-colors ${
                i < Math.round(value * 10) ? "bg-orange-500" : "bg-stone-900"
              }`}
            />
          ))}
        </div>

        <button
          onClick={() => onAdjust(type, value, "UP")}
          className="p-1.5 border border-stone-800 bg-stone-900/30 hover:border-stone-600 text-stone-400 rounded-sm cursor-pointer active:translate-y-0.5"
        >
          <Plus size={11} />
        </button>
      </div>
    </div>
  );
}

export function SettingsModal() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("AUDIO");

  const [gameScale, setGameScale] = useState<GameScale>(getSavedGameScale);

  const [appliedGameScale, setAppliedGameScale] =
    useState<GameScale>(getSavedGameScale);

  const { masterVolume, sfxVolume, ambientVolume, setVolume, setView } =
    useGameStore();

  const adjustVolumeStep = (
    type: "master" | "sfx" | "ambient",
    currentVal: number,
    direction: "UP" | "DOWN",
  ) => {
    const step = 0.1;
    const newVal = direction === "UP" ? currentVal + step : currentVal - step;

    setVolume(type, Math.max(0, Math.min(1, newVal)));
  };

  const applySettings = () => {
    localStorage.setItem("game-scale", String(gameScale));

    setAppliedGameScale(gameScale);

    window.dispatchEvent(
      new CustomEvent("game-scale-change", {
        detail: { gameScale: gameScale / 100 },
      }),
    );

    setView("MAIN");
  };

  const tabs: {
    id: SettingsTab;
    label: string;
    icon: typeof Volume2;
  }[] = [
    { id: "AUDIO", label: "Audio", icon: Volume2 },
    { id: "DISPLAY", label: "Display", icon: Monitor },
  ];

  return (
    <>
      {/* SETTINGS MODAL */}
      <div
        onMouseMove={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-0 backdrop-blur-xs flex items-center justify-center z-9999 font-mono select-none pointer-events-auto"
      >
        <div className="w-full max-w-xl border border-stone-800 bg-stone-950 rounded-sm shadow-lg relative mx-4 overflow-hidden">
          {/* HEADER */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-stone-900">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-950/30 border border-orange-900/40 rounded-sm">
                <Settings size={15} className="text-orange-500" />
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-black text-stone-200 tracking-[0.2em] uppercase">
                  System Settings
                </span>
                <span className="text-[8px] text-stone-600 tracking-widest uppercase">
                  Configuration Terminal
                </span>
              </div>
            </div>

            <button
              onClick={() => setView("MAIN")}
              className="p-2 text-stone-600 hover:text-stone-300 hover:bg-stone-900 rounded-sm cursor-pointer transition-colors"
            >
              <X size={15} />
            </button>
          </div>

          {/* TABS */}
          <div className="grid grid-cols-2 border-b border-stone-900 bg-black/20">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center justify-center gap-2 py-4 text-[9px] font-bold uppercase tracking-[0.15em] transition-all cursor-pointer ${
                    selected
                      ? "text-orange-400 bg-orange-950/10"
                      : "text-stone-600 hover:text-stone-400 hover:bg-stone-900/30"
                  }`}
                >
                  <Icon size={13} />
                  {tab.label}

                  {selected && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 shadow-[0_0_8px_#f97316]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB CONTENT */}
          <div className="p-6 min-h-70">
            {/* AUDIO TAB */}
            {activeTab === "AUDIO" && (
              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-2 mb-1">
                  <Volume2 size={12} className="text-orange-500" />
                  <span className="text-[10px] font-black text-stone-300 tracking-widest uppercase">
                    Audio Configuration
                  </span>
                </div>

                <VolumeControl
                  label="Master System"
                  value={masterVolume}
                  type="master"
                  onAdjust={adjustVolumeStep}
                />

                <VolumeControl
                  label="Sound Effects"
                  value={sfxVolume}
                  type="sfx"
                  onAdjust={adjustVolumeStep}
                />

                <VolumeControl
                  label="Ambient Hum"
                  value={ambientVolume}
                  type="ambient"
                  onAdjust={adjustVolumeStep}
                />
              </div>
            )}

            {/* DISPLAY TAB */}
            {activeTab === "DISPLAY" && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-2 mb-1">
                  <Monitor size={12} className="text-orange-500" />
                  <span className="text-[10px] font-black text-stone-300 tracking-widest uppercase">
                    Display Configuration
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">
                    Game Scale
                  </span>
                  <span className="text-[8px] text-stone-600 uppercase tracking-wider">
                    Window Adaptive
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {GAME_SCALES.map((option) => {
                    const selected = gameScale === option.value;
                    const applied = appliedGameScale === option.value;

                    return (
                      <button
                        key={option.value}
                        onClick={() => setGameScale(option.value)}
                        className={`flex items-center justify-between p-3 border rounded-sm transition-all cursor-pointer ${
                          selected
                            ? "border-orange-600/70 bg-orange-950/20"
                            : "border-stone-900 bg-stone-900/20 hover:border-stone-700"
                        }`}
                      >
                        <div className="flex flex-col gap-1 text-left">
                          <span
                            className={`text-[10px] font-bold tracking-wider ${
                              selected ? "text-orange-400" : "text-stone-300"
                            }`}
                          >
                            {option.label}
                          </span>

                          <span className="text-[8px] text-stone-600 uppercase tracking-wider">
                            {option.description}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {applied && (
                            <span className="text-[7px] text-stone-600 uppercase">
                              Active
                            </span>
                          )}

                          {selected && (
                            <Check size={13} className="text-orange-500" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[8px] text-stone-600 leading-relaxed">
                  Automatically fits the game to your browser window. Adjust the
                  scale to make the entire game smaller.
                </p>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-stone-900 bg-black/20">
            <span className="text-[8px] text-stone-700 uppercase tracking-wider">
              {activeTab === "AUDIO"
                ? "Audio Parameters"
                : "Display Parameters"}
            </span>

            <button
              onClick={applySettings}
              className="flex items-center gap-2 py-2.5 px-5 border border-orange-900/50 hover:border-orange-600 bg-orange-950/20 hover:bg-orange-950/40 text-orange-500 hover:text-orange-400 text-[9px] font-bold tracking-widest uppercase rounded-sm transition-all cursor-pointer active:translate-y-0.5"
            >
              <Check size={12} />
              Apply Settings
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
