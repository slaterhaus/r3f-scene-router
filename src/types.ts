import type { ReactNode } from "react";

export type ControlsType = "orbit" | "fly" | "trackball" | "head" | "pointer-lock" | "map" | "none";

export interface PostProcessingConfig {
  bloom?: boolean | { intensity?: number; radius?: number };
  depthOfField?: boolean | {
    focusDistance?: number;
    focusRange?: number;
    bokehScale?: number;
  };
  vignette?: boolean | { offset?: number; darkness?: number };
}

export interface TransitionConfig {
  /** Duration in seconds for camera position/rotation lerp */
  duration?: number;
  /** Easing function name */
  easing?: "linear" | "easeInOut" | "easeIn" | "easeOut";
  /** Whether to fade between scenes */
  fade?: boolean;
  /** Fade duration in seconds */
  fadeDuration?: number;
}

export interface SceneConfig {
  /** The R3F component to render inside the canvas */
  Component: () => JSX.Element;
  /** Camera position [x, y, z] */
  position?: [number, number, number];
  /** Camera rotation [x, y, z] in radians */
  rotation?: [number, number, number];
  /** Camera field of view (perspective only) */
  fov?: number;
  /** Control scheme for this scene */
  controls?: ControlsType;
  /** Post-processing effects */
  postProcessing?: PostProcessingConfig;
  /** Transition configuration when entering this scene */
  transition?: TransitionConfig;
  /** Camera type */
  camera?: "perspective" | "orthographic";
  /** Optional scene-level metadata */
  meta?: Record<string, unknown>;
}

export interface SceneRouterProps {
  /** Map of scene name → config */
  scenes: Map<string, SceneConfig>;
  /** The active scene key. Pass from your own URL/state management. */
  activeScene: string;
  /** Fallback scene if activeScene doesn't match */
  fallback?: string;
  /** Global default transition config */
  defaultTransition?: TransitionConfig;
  /** Global default controls type */
  defaultControls?: ControlsType;
  /** Callback when a scene component calls navigate() — use this to update your state/URL */
  onNavigate?: (scene: string) => void;
  /** Canvas props to forward */
  shadows?: boolean;
  /** Children rendered outside the scene (e.g., HUD, UI overlays) */
  children?: ReactNode;
}
