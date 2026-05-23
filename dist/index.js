// src/scene-router.tsx
import { useState, useEffect, useRef as useRef2, useMemo, useCallback as useCallback2 } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  FlyControls,
  TrackballControls,
  MapControls,
  PointerLockControls
} from "@react-three/drei";
import { EffectComposer, Bloom, DepthOfField, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

// src/hooks.ts
import { createContext, useContext } from "react";
var SceneContext = createContext({
  activeScene: "",
  config: void 0,
  navigate: () => {
  },
  isTransitioning: false
});
function useScene() {
  return useContext(SceneContext);
}
function useSceneTransition() {
  const { isTransitioning, config } = useContext(SceneContext);
  return {
    isTransitioning,
    transition: config?.transition
  };
}

// src/scene-router.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function SceneCamera({ config, transitionDuration, sceneKey }) {
  const { camera } = useThree();
  const startPos = useRef2(new THREE.Vector3());
  const startRot = useRef2(new THREE.Euler());
  const endPos = useRef2(new THREE.Vector3());
  const endRot = useRef2(new THREE.Euler());
  const lastPos = useRef2(new THREE.Vector3());
  const lastRot = useRef2(new THREE.Euler());
  const progress = useRef2(1);
  const initialized = useRef2(false);
  if (!initialized.current) {
    const [x, y, z] = config.position || [0, 0, 5];
    camera.position.set(x, y, z);
    const worldPos = config.meta?.worldPosition || [0, 0, 0];
    camera.lookAt(worldPos[0], worldPos[1], worldPos[2]);
    lastPos.current.set(x, y, z);
    lastRot.current.set(camera.rotation.x, camera.rotation.y, camera.rotation.z);
    initialized.current = true;
  }
  useEffect(() => {
    if (progress.current === 1 && !initialized.current) return;
    startPos.current.set(camera.position.x, camera.position.y, camera.position.z);
    startRot.current.set(camera.rotation.x, camera.rotation.y, camera.rotation.z);
    const [x, y, z] = config.position || [0, 0, 5];
    endPos.current.set(x, y, z);
    const worldPos = config.meta?.worldPosition || [0, 0, 0];
    const tempCam = camera.clone();
    tempCam.position.set(x, y, z);
    tempCam.lookAt(worldPos[0], worldPos[1], worldPos[2]);
    endRot.current.set(tempCam.rotation.x, tempCam.rotation.y, tempCam.rotation.z);
    progress.current = 0;
  }, [sceneKey]);
  useFrame((_, delta) => {
    if (progress.current >= 1) {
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
function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}
function SceneControls({ type, enabled, target }) {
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
      return /* @__PURE__ */ jsx(
        OrbitControls,
        {
          target: orbitTarget,
          enableDamping: false,
          minPolarAngle: 0,
          maxPolarAngle: Math.PI
        }
      );
    case "fly":
      return /* @__PURE__ */ jsx(FlyControls, { movementSpeed: 5, rollSpeed: 0.5 });
    case "trackball":
      return /* @__PURE__ */ jsx(TrackballControls, {});
    case "map":
      return /* @__PURE__ */ jsx(MapControls, { target: orbitTarget });
    case "pointer-lock":
      return /* @__PURE__ */ jsx(PointerLockControls, {});
    case "head":
      return /* @__PURE__ */ jsx(OrbitControls, {});
    case "none":
    default:
      return null;
  }
}
function ScenePostProcessing({ config }) {
  if (!config) return null;
  const hasAnyEffect = config.bloom || config.depthOfField || config.vignette;
  if (!hasAnyEffect) return null;
  const bloomProps = config.bloom === true ? { intensity: 1, radius: 0 } : typeof config.bloom === "object" ? config.bloom : void 0;
  const dofProps = config.depthOfField === true ? { focusDistance: 2, focusRange: 1, bokehScale: 5 } : typeof config.depthOfField === "object" ? config.depthOfField : void 0;
  const vignetteProps = config.vignette === true ? { offset: 0.3, darkness: 0.7 } : typeof config.vignette === "object" ? config.vignette : void 0;
  const effects = [];
  if (dofProps) effects.push(/* @__PURE__ */ jsx(DepthOfField, { ...dofProps }, "dof"));
  if (bloomProps) effects.push(/* @__PURE__ */ jsx(Bloom, { ...bloomProps }, "bloom"));
  if (vignetteProps) effects.push(/* @__PURE__ */ jsx(Vignette, { ...vignetteProps }, "vignette"));
  return /* @__PURE__ */ jsx(EffectComposer, { children: effects.filter(Boolean) });
}
function SceneRouter({
  scenes,
  activeScene,
  fallback,
  defaultTransition = { duration: 0.8, easing: "easeInOut" },
  defaultControls = "orbit",
  onNavigate,
  shadows = true,
  children
}) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const config = scenes.get(activeScene) || (fallback ? scenes.get(fallback) : void 0);
  const controls = config?.controls || defaultControls;
  const transitionDuration = config?.transition?.duration ?? defaultTransition.duration ?? 0.8;
  const navigate = useCallback2((scene) => {
    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), transitionDuration * 1e3);
    if (onNavigate) onNavigate(scene);
  }, [transitionDuration, onNavigate]);
  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => setIsTransitioning(false), transitionDuration * 1e3);
    return () => clearTimeout(timer);
  }, [activeScene, transitionDuration]);
  const contextValue = useMemo(() => ({
    activeScene,
    config,
    navigate,
    isTransitioning
  }), [activeScene, config, navigate, isTransitioning]);
  return /* @__PURE__ */ jsxs(SceneContext.Provider, { value: contextValue, children: [
    /* @__PURE__ */ jsxs(Canvas, { shadows, children: [
      config && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(SceneCamera, { config, transitionDuration, sceneKey: activeScene }),
        /* @__PURE__ */ jsx(SceneControls, { type: controls, enabled: !isTransitioning, target: config.meta?.worldPosition }),
        /* @__PURE__ */ jsx(ScenePostProcessing, { config: config.postProcessing })
      ] }),
      Array.from(scenes.entries()).map(([key, sceneConfig]) => /* @__PURE__ */ jsx("group", { position: sceneConfig.meta?.worldPosition || [0, 0, 0], children: /* @__PURE__ */ jsx(sceneConfig.Component, {}) }, key))
    ] }),
    children
  ] });
}

// src/define-scenes.ts
function defineScenes(config) {
  const map = /* @__PURE__ */ new Map();
  for (const [key, value] of Object.entries(config)) {
    map.set(key, {
      position: [0, 0, 5],
      rotation: [0, 0, 0],
      controls: "orbit",
      camera: "perspective",
      ...value
    });
  }
  return map;
}
export {
  SceneRouter,
  defineScenes,
  useScene,
  useSceneTransition
};
