import { AnimatePresence } from "framer-motion";
import { useGameStore } from "../store/useGameStore";
import { EnemyUnit } from "./EnemyUnit";
import CommandCenter from "./CommandCenter";
import { WaveAlert } from "./WaveAlert";
import UpperTerminal from "./UpperTerminal";
import { useEffect, useRef, useState } from "react";
import Player from "./Player";
import { BulletCanvas } from "./BulletCanvas";
import desertBackground from "../assets/fields/desert/desert.png";
import { useHotkeys } from "../hooks/useHotkeys";
import EnemyProjectiles from "./EnemyProjectiles";
import { GAME_WIDTH, GAME_HEIGHT } from "../constants/game";
import { VfxManager } from "./VfxManager";
import { BossTelegraph } from "./BossTelegraph";

export function Arena() {
  const { enemies, abilityActive, status } = useGameStore();
  const updatePlayerPosition = useGameStore((state) => state.updatePlayerPos);

  const containerRef = useRef<HTMLDivElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  const [virtualWidth, setVirtualWidth] = useState(GAME_WIDTH);
  const [scale, setScale] = useState(1);

  const [gameScale, setGameScale] = useState(() => {
    const saved = Number(localStorage.getItem("game-scale"));

    return saved >= 75 && saved <= 100 ? saved / 100 : 1;
  });

  useHotkeys();

  const mousePos = useRef({ x: GAME_WIDTH / 2, y: 720 });
  const currentPos = useRef({ x: GAME_WIDTH / 2, y: 720 });

  useEffect(() => {
    const handleGameScaleChange = (event: Event) => {
      const customEvent = event as CustomEvent<{
        gameScale: number;
      }>;

      setGameScale(Math.max(0.75, Math.min(1, customEvent.detail.gameScale)));
    };

    window.addEventListener("game-scale-change", handleGameScaleChange);

    return () => {
      window.removeEventListener("game-scale-change", handleGameScaleChange);
    };
  }, []);

  // Adapt virtual width to the available screen ratio.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;

      const fitScale = Math.min(width / GAME_WIDTH, height / GAME_HEIGHT);

      const nextVirtualWidth = Math.max(GAME_WIDTH, width / fitScale);

      setScale(fitScale * gameScale);
      setVirtualWidth(nextVirtualWidth);
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, [gameScale]);

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = arena.getBoundingClientRect();

      const x = ((e.clientX - rect.left) / rect.width) * virtualWidth;
      const y = ((e.clientY - rect.top) / rect.height) * GAME_HEIGHT;

      mousePos.current.x = Math.max(48, Math.min(virtualWidth - 48, x));
      mousePos.current.y = Math.max(540, Math.min(765, y));
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        useGameStore.getState().setFiring(true);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        useGameStore.getState().setFiring(false);
      }
    };

    const handleMouseLeave = () => {
      useGameStore.getState().setFiring(false);
    };

    let animationFrameId: number;

    const updateLoop = () => {
      if (playerRef.current) {
        const ease = 0.18;

        currentPos.current.x +=
          (mousePos.current.x - currentPos.current.x) * ease;

        currentPos.current.y +=
          (mousePos.current.y - currentPos.current.y) * ease;

        playerRef.current.style.left = `${currentPos.current.x}px`;
        playerRef.current.style.top = `${currentPos.current.y}px`;

        updatePlayerPosition(
          (currentPos.current.x / virtualWidth) * 100,
          (currentPos.current.y / GAME_HEIGHT) * 100,
        );
      }

      animationFrameId = requestAnimationFrame(updateLoop);
    };

    arena.addEventListener("mousemove", handleMouseMove);
    arena.addEventListener("mousedown", handleMouseDown);
    arena.addEventListener("mouseup", handleMouseUp);
    arena.addEventListener("mouseleave", handleMouseLeave);

    animationFrameId = requestAnimationFrame(updateLoop);

    return () => {
      arena.removeEventListener("mousemove", handleMouseMove);
      arena.removeEventListener("mousedown", handleMouseDown);
      arena.removeEventListener("mouseup", handleMouseUp);
      arena.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [updatePlayerPosition, virtualWidth]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden flex items-center justify-center"
    >
      <div
        ref={arenaRef}
        className="relative shrink-0 overflow-hidden"
        style={{
          width: virtualWidth,
          height: GAME_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: "center",
          cursor: status === "PLAYING" ? "none" : "default",
        }}
      >
        <Battlefield />

        <BossTelegraph />

        <UpperTerminal />
        <WaveAlert />

        <BulletCanvas />
        <EnemyProjectiles />

        <VfxManager />

        <AnimatePresence>
          {enemies.map((enemy) => (
            <EnemyUnit key={enemy.id} enemy={enemy} />
          ))}
        </AnimatePresence>

        {abilityActive.find((a) => a === "NAPALM") && (
          <div className="napalm-overlay">
            <div className="fire-glow" />
          </div>
        )}

        <div
          ref={playerRef}
          className="absolute w-30 h-30 z-30 pointer-events-none"
          style={{
            left: virtualWidth / 2,
            top: 720,
            transform: "translate(-50%, -50%)",
          }}
        >
          <Player />
        </div>

        <CommandCenter />
      </div>
    </div>
  );
}

const Battlefield = () => {
  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${desertBackground})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          filter: "brightness(0.4) saturate(0.85) contrast(1.15)",
          transform: "scale(1.05)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(40,18,6,.12), rgba(15,8,2,.45))",
          mixBlendMode: "multiply",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              transparent 30%,
              rgba(0,0,0,0.3) 60%,
              rgba(0,0,0,0.9) 100%
            )
          `,
          mixBlendMode: "multiply",
        }}
      />
    </div>
  );
};
