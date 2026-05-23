import * as react_jsx_runtime from 'react/jsx-runtime';
import { ReactNode } from 'react';

type ControlsType = "orbit" | "fly" | "trackball" | "head" | "pointer-lock" | "map" | "none";
interface PostProcessingConfig {
    bloom?: boolean | {
        intensity?: number;
        radius?: number;
    };
    depthOfField?: boolean | {
        focusDistance?: number;
        focusRange?: number;
        bokehScale?: number;
    };
    vignette?: boolean | {
        offset?: number;
        darkness?: number;
    };
}
interface TransitionConfig {
    /** Duration in seconds for camera position/rotation lerp */
    duration?: number;
    /** Easing function name */
    easing?: "linear" | "easeInOut" | "easeIn" | "easeOut";
    /** Whether to fade between scenes */
    fade?: boolean;
    /** Fade duration in seconds */
    fadeDuration?: number;
}
interface SceneConfig {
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
interface SceneRouterProps {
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

/**
 * The main scene router. Renders a persistent Canvas and swaps scene
 * content, camera, controls, and post-processing based on activeScene.
 *
 * @example
 * ```tsx
 * import { SceneRouter, defineScenes } from "r3f-scene-router";
 *
 * const scenes = defineScenes({
 *   home: { Component: HomeScene, position: [0, 5, 10], controls: "orbit" },
 *   gallery: { Component: GalleryScene, controls: "pointer-lock" }
 * });
 *
 * function App() {
 *   const [scene, setScene] = useState("home");
 *   return <SceneRouter scenes={scenes} activeScene={scene} />;
 * }
 * ```
 */
declare function SceneRouter({ scenes, activeScene, fallback, defaultTransition, defaultControls, onNavigate, shadows, children, }: SceneRouterProps): react_jsx_runtime.JSX.Element;

interface SceneContextValue {
    activeScene: string;
    config: SceneConfig | undefined;
    navigate: (scene: string) => void;
    isTransitioning: boolean;
}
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
declare function useScene(): SceneContextValue;
/**
 * Access transition state for building custom transitions.
 */
declare function useSceneTransition(): {
    isTransitioning: boolean;
    transition: TransitionConfig | undefined;
};

/**
 * Define scenes declaratively.
 *
 * @example
 * ```tsx
 * const scenes = defineScenes({
 *   home: {
 *     Component: HomeScene,
 *     position: [0, 5, 10],
 *     controls: "orbit",
 *     postProcessing: { bloom: true }
 *   },
 *   gallery: {
 *     Component: GalleryScene,
 *     position: [0, 2, 0],
 *     controls: "pointer-lock",
 *     postProcessing: { depthOfField: { focusDistance: 5 } }
 *   }
 * });
 * ```
 */
declare function defineScenes(config: Record<string, SceneConfig>): Map<string, SceneConfig>;

export { type ControlsType, type PostProcessingConfig, type SceneConfig, SceneRouter, type SceneRouterProps, type TransitionConfig, defineScenes, useScene, useSceneTransition };
