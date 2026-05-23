import { createContext, useContext, useCallback, useRef } from "react";
import type { SceneConfig, TransitionConfig } from "./types";

interface SceneContextValue {
  activeScene: string;
  config: SceneConfig | undefined;
  navigate: (scene: string) => void;
  isTransitioning: boolean;
}

export const SceneContext = createContext<SceneContextValue>({
  activeScene: "",
  config: undefined,
  navigate: () => {},
  isTransitioning: false,
});

/**
 * Access the current scene configuration and navigation.
 *
 * @example
 * ```tsx
 * function MyScene() {
 *   const { activeScene, navigate } = useScene();
 *   return <mesh onClick={() => navigate("other-scene")} />;
 * }
 * ```
 */
export function useScene() {
  return useContext(SceneContext);
}

/**
 * Access transition state for building custom transitions.
 */
export function useSceneTransition() {
  const { isTransitioning, config } = useContext(SceneContext);
  return {
    isTransitioning,
    transition: config?.transition,
  };
}
