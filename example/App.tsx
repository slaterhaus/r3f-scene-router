import React, { useState, useRef, useEffect } from "react";
import { SceneRouter, defineScenes, useScene } from "../src";

// ─── Scene Components ─────────────────────────────────────────

function HomeScene() {
  const { navigate } = useScene();
  const meshRef = useRef<any>();

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <mesh
        ref={meshRef}
        onClick={() => navigate("gallery")}
        position={[0, 0, 0]}
      >
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial color="#4488ff" />
      </mesh>
      <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
    </>
  );
}

function GalleryScene() {
  const { navigate } = useScene();
  const colors = ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#54a0ff"];

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 5, 0]} intensity={100} />
      {colors.map((color, i) => (
        <mesh
          key={i}
          position={[(i - 2) * 2.5, 0, 0]}
          onClick={() => navigate("physics")}
        >
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
    </>
  );
}

function PhysicsScene() {
  const { navigate } = useScene();
  const groupRef = useRef<any>();

  // Simple spinning animation
  React.useEffect(() => {
    let frame: number;
    const animate = () => {
      if (groupRef.current) {
        groupRef.current.rotation.y += 0.005;
        groupRef.current.rotation.x += 0.002;
      }
      frame = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={200} color="#ff8844" />
      <pointLight position={[-10, -5, 5]} intensity={100} color="#4488ff" />
      <group ref={groupRef} onClick={() => navigate("home")}>
        {Array.from({ length: 20 }).map((_, i) => {
          const theta = (i / 20) * Math.PI * 2;
          const r = 4;
          return (
            <mesh key={i} position={[Math.cos(theta) * r, Math.sin(theta) * r, 0]}>
              <boxGeometry args={[0.5, 0.5, 0.5]} />
              <meshStandardMaterial
                color={`hsl(${(i / 20) * 360}, 70%, 60%)`}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>
    </>
  );
}

// ─── Scene Definitions ────────────────────────────────────────

const scenes = defineScenes({
  home: {
    Component: HomeScene,
    position: [0, 2, 8],
    rotation: [-0.2, 0, 0],
    controls: "orbit",
    transition: { duration: 1.5 },
    meta: { worldPosition: [0, 0, 0] },
  },
  gallery: {
    Component: GalleryScene,
    position: [50, 1, 6],
    rotation: [0, 0, 0],
    controls: "orbit",
    transition: { duration: 2.0 },
    meta: { worldPosition: [50, 0, 0] },
  },
  physics: {
    Component: PhysicsScene,
    position: [100, 0, 10],
    rotation: [0, 0, 0],
    controls: "orbit",
    transition: { duration: 2.0 },
    meta: { worldPosition: [100, 0, 0] },
  },
});

// ─── URL Sync ─────────────────────────────────────────────────

function getSceneFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get("scene") || "home";
}

function setSceneInUrl(scene: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("scene", scene);
  window.history.pushState({}, "", url.toString());
}

// ─── App ──────────────────────────────────────────────────────

export default function App() {
  const [activeScene, setActiveScene] = useState(getSceneFromUrl);

  // Sync state → URL
  function navigate(scene: string) {
    setActiveScene(scene);
    setSceneInUrl(scene);
  }

  // Sync URL → state (browser back/forward)
  useEffect(() => {
    const onPopState = () => setActiveScene(getSceneFromUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a1a" }}>
      <nav
        style={{
          position: "fixed",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 100,
          display: "flex",
          gap: 8,
        }}
      >
        {["home", "gallery", "physics"].map((scene) => (
          <button
            key={scene}
            onClick={() => navigate(scene)}
            style={{
              padding: "8px 16px",
              border: activeScene === scene ? "1px solid #4488ff" : "1px solid #333",
              borderRadius: 6,
              background: activeScene === scene ? "#1a3a6b" : "#16213e",
              color: activeScene === scene ? "#fff" : "#888",
              cursor: "pointer",
              fontFamily: "monospace",
              fontSize: 13,
            }}
          >
            {scene}
          </button>
        ))}
      </nav>

      <SceneRouter scenes={scenes} activeScene={activeScene} fallback="home" onNavigate={navigate} />

      <div
        style={{
          position: "fixed",
          bottom: 16,
          left: "50%",
          transform: "translateX(-50%)",
          color: "#444",
          fontFamily: "monospace",
          fontSize: 11,
        }}
      >
        Click objects to navigate between scenes
      </div>
    </div>
  );
}
