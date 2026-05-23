# r3f-scene-router

**Declarative scene router for React Three Fiber — one persistent Canvas, many scenes.**

Define your 3D scenes with camera positions, controls, and post-processing effects. The router handles smooth transitions between them while keeping the WebGL context alive.

## Why

React Three Fiber apps typically face a choice:
- **One giant scene** with visibility toggling (complex, poor separation)
- **Multiple Canvases** (each remounts the WebGL context — expensive, flickery)

`r3f-scene-router` gives you the third option: **one Canvas, many scenes**, with declarative configuration for camera, controls, and effects per scene.

## Quick Start

```tsx
import { SceneRouter, defineScenes } from "r3f-scene-router";
import { useState } from "react";

const scenes = defineScenes({
  home: {
    Component: HomeScene,
    position: [0, 5, 10],
    controls: "orbit",
    postProcessing: { bloom: true, depthOfField: { focusDistance: 5 } }
  },
  gallery: {
    Component: GalleryScene,
    position: [0, 2, 0],
    controls: "pointer-lock",
    transition: { duration: 1.2 }
  },
  physics: {
    Component: PhysicsScene,
    position: [-20, 0, 0],
    controls: "orbit",
    postProcessing: { vignette: true }
  }
});

function App() {
  const [scene, setScene] = useState("home");

  return (
    <>
      <nav>
        <button onClick={() => setScene("home")}>Home</button>
        <button onClick={() => setScene("gallery")}>Gallery</button>
        <button onClick={() => setScene("physics")}>Physics</button>
      </nav>
      <SceneRouter scenes={scenes} activeScene={scene} />
    </>
  );
}
```

## Features

- **Smooth camera transitions** — lerp between positions/rotations with configurable easing
- **Per-scene controls** — orbit, fly, trackball, pointer-lock, map, or none
- **Per-scene post-processing** — bloom, depth-of-field, vignette (composable)
- **Persistent Canvas** — WebGL context never remounts, no flicker
- **Type-safe** — full TypeScript with `SceneConfig` interface
- **Framework-agnostic routing** — bring your own URL strategy (Next.js, React Router, or plain state)
- **Hooks** — `useScene()` for accessing config/navigation inside scenes

## API

### `defineScenes(config)`

Helper to create a scene map with sensible defaults.

### `<SceneRouter>`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `scenes` | `Map<string, SceneConfig>` | required | Scene definitions |
| `activeScene` | `string` | required | Currently active scene key |
| `fallback` | `string` | — | Scene to show if `activeScene` doesn't match |
| `defaultTransition` | `TransitionConfig` | `{ duration: 0.8 }` | Default camera transition |
| `defaultControls` | `ControlsType` | `"orbit"` | Default control scheme |
| `shadows` | `boolean` | `true` | Enable shadows |

### `SceneConfig`

```typescript
interface SceneConfig {
  Component: () => JSX.Element;
  position?: [number, number, number];
  rotation?: [number, number, number];
  fov?: number;
  controls?: "orbit" | "fly" | "trackball" | "head" | "pointer-lock" | "map" | "none";
  postProcessing?: {
    bloom?: boolean | { intensity?: number; radius?: number };
    depthOfField?: boolean | { focusDistance?: number; focusRange?: number; bokehScale?: number };
    vignette?: boolean | { offset?: number; darkness?: number };
  };
  transition?: { duration?: number; easing?: string };
  camera?: "perspective" | "orthographic";
  meta?: Record<string, unknown>;
}
```

### `useScene()`

Hook for scene components to access routing context:

```tsx
function MyScene() {
  const { activeScene, config, navigate, isTransitioning } = useScene();
  return <mesh onClick={() => navigate("other-scene")} />;
}
```

## Integration with URL Routing

The router doesn't own the URL — you do. Wire it to any routing strategy:

```tsx
// Next.js
const scene = useRouter().query.view as string || "home";

// React Router
const { scene } = useParams();

// Plain state
const [scene, setScene] = useState("home");
```

## License

MIT
