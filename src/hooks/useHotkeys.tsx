import { useEffect } from "react";
import { useGameStore } from "../store/useGameStore";

export const useHotkeys = () => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = useGameStore.getState();

      // Return if game is not playing
      if (state.status !== "PLAYING") return;
      e.preventDefault();

      if (e.altKey) {
        e.preventDefault(); // Prevent browser behavior for alt key
        switch (e.key) {
          case "1":
            state.triggerAbility("EMP");
            break;
          case "2":
            state.triggerAbility("REPAIR");
            break;
          case "3":
            state.triggerAbility("OVERCLOCK");
            break;
          case "4":
            state.triggerAbility("NAPALM");
            break;
        }
        return;
      }

      // Weapon selection: [1-4]
      switch (e.key) {
        case "1":
          state.updateTurretType("SENTRY");
          break;
        case "2":
          state.updateTurretType("SNIPER");
          break;
        case "3":
          state.updateTurretType("SHOTGUN");
          break;
        case "4":
          state.updateTurretType("ROCKET");
          break;
        default:
          break;
      }
      // =========================================================================
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 2) return;

      const state = useGameStore.getState();

      if (state.status !== "PLAYING") return;

      // Don't activate when interacting with UI.
      if (
        (e.target as HTMLElement).closest("button, input, textarea, select")
      ) {
        return;
      }

      e.preventDefault();
      state.activateShield();
    };

    const handleContextMenu = (e: MouseEvent) => {
      const state = useGameStore.getState();

      if (state.status === "PLAYING") {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("contextmenu", handleContextMenu);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);
};
