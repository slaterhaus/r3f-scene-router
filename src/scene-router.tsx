import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  FlyControls,
  TrackballControls,
  MapControls,
  PointerLockControls,
} from "@react-three/drei";
import { EffectComposer, Bloom, DepthOfField, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

import type { SceneRouterProps, SceneConfig, ControlsType, PostProcessingConfig } from "./types";
import { SceneContext } from "./hooks";

// ─── Camera Controller ──────────────────────────────────────────

interface CameraProps {
  config: SceneConfig;
  transitionDuration: number;
  sceneKey: string;
}

function SceneCamera({ config, transitionDuration, sceneKey }: CameraProps) {
  const { camera } = useThree();
  const startPos = useRef(new THREE.Vector3());
  const startRot = useRef(new THREE.Euler());
  const endPos = useRef(new THREE.Vector3());
  const endRot = useRef(new THREE.Euler());
  const lastPos = useRef(new THREE.Vector3());
  const lastRot = useRef(new THREE.Euler());
  const progress = useRef(1);
  const initialized = useRef(false);

  // On first mount, set camera to initial config position looking at world origin
  if (!initialized.current) {
    const [x, y, z] = config.position || [0, 0, 5];
    camera.position.set(x, y, z);
    const worldPos = config.meta?.worldPosition as [number, number, number] || [0, 0, 0];
    camera.lookAt(worldPos[0], worldPos[1], worldPos[2]);
    lastPos.current.set(x, y, z);
    lastRot.current.set(camera.rotation.x, camera.rotation.y, camera.rotation.z);
    initialized.current = true;
  }

  useEffect(() => {
    if (progress.current === 1 && !initialized.current) return;

    // Always capture where the camera IS right now — handles mid-transition redirects
    startPos.current.set(camera.position.x, camera.position.y, camera.position.z);
    startRot.current.set(camera.rotation.x, camera.rotation.y, camera.rotation.z);

    const [x, y, z] = config.position || [0, 0, 5];
    endPos.current.set(x, y, z);

    // Compute end rotation by looking at the scene's world position
    const worldPos = config.meta?.worldPosition as [number, number, number] || [0, 0, 0];
    const tempCam = camera.clone();
    tempCam.position.set(x, y, z);
    tempCam.lookAt(worldPos[0], worldPos[1], worldPos[2]);
    endRot.current.set(tempCam.rotation.x, tempCam.rotation.y, tempCam.rotation.z);

    // Reset progress to begin transition
    progress.current = 0;
  }, [sceneKey]);

  // Run at priority -1 so it executes BEFORE controls
  useFrame((_, delta) => {
    if (progress.current >= 1) {
      // Not transitioning — just track current camera position for next transition start
      lastPos.current.set(camera.position.x, camera.position.y, camera.position.z);
      lastRot.current.set(camera.rotation.x, camera.rotation.y, camera.rotation.z);
      return;
    }

    const step = transitionDuration > 0 ? delta / transitionDuration : 1;
    progress.current = Math.min(1, progress.current + step);

    const t = easeInOut(progress.current);

    camera.position.x = startPos.current.x + (endPos.current.x - startPos.current.x) * t;
    camera.position.y = startPos.current.y + (endPos.current.y - startPos.current.y) * t;
    camera.position.z = startPos.current.z + (endPos.current.z - startPos.current.z) * t;

    camera.rotation.x = startRot.current.x + (endRot.current.x - startRot.current.x) * t;
    camera.rotation.y = startRot.current.y + (endRot.current.y - startRot.current.y) * t;
    camera.rotation.z = startRot.current.z + (endRot.current.z - startRot.current.z) * t;

  }, -1);

  return null;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

// ─── Controls ───────────────────────────────────────────────────

function SceneControls({ type, enabled, target }: { type: ControlsType; enabled: boolean; target?: [number, number, number] }) {
  const [ready, setReady] = useState(false);
  const { camera } = useThree();

  useEffect(() => {
    if (enabled) {
      const id = requestAnimationFrame(() => setReady(true));
      return () => cancelAnimationFrame(id);
    } else {
      setReady(false);
    }
  }, [enabled]);

  if (!ready) return null;

  const orbitTarget = target || [0, 0, 0];

  switch (type) {
    case "orbit":
      return <OrbitControls
        target={orbitTarget}
        enableDamping={false}
        // Prevent polar angle constraint from nudging camera on mount
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
      />;
    case "fly":
      return <FlyControls movementSpeed={5} rollSpeed={0.5} />;
    case "trackball":
      return <TrackballControls />;
    case "map":
      return <MapControls target={orbitTarget} />;
    case "pointer-lock":
      return <PointerLockControls />;
    case "head":
      return <OrbitControls />;
    case "none":
    default:
      return null;
  }
}

// ─── Post-Processing ────────────────────────────────────────────

function ScenePostProcessing({ config }: { config: PostProcessingConfig | undefined }) {
  if (!config) return null;

  const hasAnyEffect = config.bloom || config.depthOfField || config.vignette;
  if (!hasAnyEffect) return null;

  const bloomProps = config.bloom === true ? { intensity: 1, radius: 0 } :
    typeof config.bloom === "object" ? config.bloom : undefined;

  const dofProps = config.depthOfField === true
    ? { focusDistance: 2, focusRange: 1, bokehScale: 5 }
    : typeof config.depthOfField === "object" ? config.depthOfField : undefined;

  const vignetteProps = config.vignette === true
    ? { offset: 0.3, darkness: 0.7 }
    : typeof config.vignette === "object" ? config.vignette : undefined;

  const effects: JSX.Element[] = [];
  if (dofProps) effects.push(<DepthOfField key="dof" {...dofProps} />);
  if (bloomProps) effects.push(<Bloom key="bloom" {...bloomProps} />);
  if (vignetteProps) effects.push(<Vignette key="vignette" {...vignetteProps} />);

  return <EffectComposer>{effects.filter(Boolean)}</EffectComposer>;
}

// ─── Main Router Component ──────────────────────────────────────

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
export function SceneRouter({
  scenes,
  activeScene,
  fallback,
  defaultTransition = { duration: 0.8, easing: "easeInOut" },
  defaultControls = "orbit",
  onNavigate,
  shadows = true,
  children,
}: SceneRouterProps) {
  const [isTransitioning, setIsTransitioning] = useState(false);

  const config = scenes.get(activeScene) || (fallback ? scenes.get(fallback) : undefined);
  const controls = config?.controls || defaultControls;
  const transitionDuration = config?.transition?.duration ?? defaultTransition.duration ?? 0.8;

  const navigate = useCallback((scene: string) => {
    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), transitionDuration * 1000);
    if (onNavigate) onNavigate(scene);
  }, [transitionDuration, onNavigate]);

  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => setIsTransitioning(false), transitionDuration * 1000);
    return () => clearTimeout(timer);
  }, [activeScene, transitionDuration]);

  const contextValue = useMemo(() => ({
    activeScene,
    config,
    navigate,
    isTransitioning,
  }), [activeScene, config, navigate, isTransitioning]);

  return (
    <SceneContext.Provider value={contextValue}>
      <Canvas shadows={shadows}>
        {config && (
          <>
            <SceneCamera config={config} transitionDuration={transitionDuration} sceneKey={activeScene} />
            <SceneControls type={controls} enabled={!isTransitioning} target={config.meta?.worldPosition as [number, number, number]} />
            <ScenePostProcessing config={config.postProcessing} />
          </>
        )}
        {/* Shared world: all scenes mounted simultaneously, spaced apart.
            Frustum culling ensures only visible geometry is rendered.
            Each scene is offset by its worldPosition (defaults to [0,0,0]). */}
        {Array.from(scenes.entries()).map(([key, sceneConfig]) => (
          <group key={key} position={sceneConfig.meta?.worldPosition as [number, number, number] || [0, 0, 0]}>
            <sceneConfig.Component />
          </group>
        ))}
      </Canvas>
      {children}
    </SceneContext.Provider>
  );
}
