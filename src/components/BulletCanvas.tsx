import React, { useRef, useEffect } from "react";
import { useGameStore } from "../store/useGameStore";
import { GAME_HEIGHT } from "../constants/game";

export const BulletCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const arena = canvas.parentElement;
    if (!arena) return;

    let arenaWidth = arena.clientWidth;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId: number;

    // Resize the internal canvas while preserving logical coordinates.
    const resizeCanvas = () => {
      arenaWidth = arena.clientWidth;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.round(arenaWidth * pixelRatio));
      canvas.height = Math.max(1, Math.round(GAME_HEIGHT * pixelRatio));

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });

    resizeObserver.observe(arena);

    resizeCanvas();

    const renderLoop = () => {
      // Draw using logical arena coordinates.
      ctx.clearRect(0, 0, arenaWidth, GAME_HEIGHT);

      const { bullets, selectedTurretType } = useGameStore.getState();

      bullets.forEach((bullet) => {
        const pixelX = (bullet.x / 100) * arenaWidth;
        const pixelY = (bullet.y / 100) * GAME_HEIGHT;

        ctx.save();

        const angle = bullet.dirX
          ? Math.atan2(bullet.dirY, bullet.dirX) + Math.PI / 2
          : 0;

        ctx.translate(pixelX, pixelY);
        ctx.rotate(angle);

        ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 2;

        let bulletWidth = 4;
        let bulletHeight = 8;
        let colorStart = "#d97706";
        let colorEnd = "#78350f";

        if (selectedTurretType === "ROCKET") {
          bulletWidth = 6;
          bulletHeight = 14;
          colorStart = "#64748b";
          colorEnd = "#334155";
        } else if (selectedTurretType === "SNIPER") {
          bulletWidth = 3;
          bulletHeight = 16;
          colorStart = "#f59e0b";
          colorEnd = "#b45309";
        }

        // Muzzle / projectile trail effect.
        if (bullet.y >= 77) {
          ctx.save();

          ctx.beginPath();
          ctx.arc(0, bulletHeight / 2, bulletWidth * 2.5, 0, Math.PI * 2);

          ctx.fillStyle = "#f59e0b";
          ctx.filter = "blur(3px)";
          ctx.fill();

          ctx.strokeStyle = "#fed7aa";
          ctx.lineWidth = 1.5;

          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(0, bulletHeight / 2);
            ctx.lineTo((i - 1) * 8, -bulletHeight);
            ctx.stroke();
          }

          ctx.restore();
        }

        // Bullet gradient.
        const gradient = ctx.createLinearGradient(
          -bulletWidth / 2,
          0,
          bulletWidth / 2,
          0,
        );

        gradient.addColorStop(0, colorEnd);
        gradient.addColorStop(0.3, colorStart);
        gradient.addColorStop(1, colorEnd);

        ctx.fillStyle = gradient;

        // Bullet body.
        ctx.beginPath();
        ctx.moveTo(-bulletWidth / 2, bulletHeight / 2);
        ctx.lineTo(-bulletWidth / 2, -bulletHeight / 4);

        ctx.quadraticCurveTo(
          -bulletWidth / 2,
          -bulletHeight / 2,
          0,
          -bulletHeight / 2,
        );

        ctx.quadraticCurveTo(
          bulletWidth / 2,
          -bulletHeight / 4,
          bulletWidth / 2,
          -bulletHeight / 4,
        );

        ctx.lineTo(bulletWidth / 2, bulletHeight / 2);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
    />
  );
};
