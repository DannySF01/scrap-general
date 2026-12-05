import { useEffect } from "react";
import { useGameStore } from "../store/useGameStore";

export const useHotkeys = () => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = useGameStore.getState();

      if (state.status !== "PLAYING") return;

      if (e.altKey) {
        e.preventDefault();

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
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      const state = useGameStore.getState();

      if (state.status !== "PLAYING") return;

      // Left mouse: shoot
      if (e.button === 0) {
        if (state.shieldActive) return;

        state.setFiring(true);
      }

      // Right mouse: activate shield
      if (e.button === 2) {
        e.preventDefault();

        if (state.shield > 0) {
          state.setFiring(false);
          state.activateShield();
        }
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      const state = useGameStore.getState();

      if (e.button === 0) {
        state.setFiring(false);
      }

      if (e.button === 2) {
        state.deactivateShield();
      }
    };

    const handleBlur = () => {
      const state = useGameStore.getState();

      state.setFiring(false);
      state.deactivateShield();
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (useGameStore.getState().status === "PLAYING") {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("contextmenu", handleContextMenu);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);
};
