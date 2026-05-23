# Changelog

## 0.1.0 (2026-05-10)

Initial release.

### Features

- **Shared-world architecture** — all scene components mounted simultaneously, frustum culling handles performance
- **Smooth camera transitions** — eased interpolation between scene camera positions with configurable duration
- **Mid-flight redirect** — changing scenes mid-transition seamlessly redirects from current interpolated position
- **Per-scene controls** — orbit, fly, trackball, pointer-lock, map, or none (auto-disabled during transitions)
- **Per-scene post-processing** — bloom, depth of field, vignette (composable per route)
- **`defineScenes()` helper** — declarative scene config with sensible defaults
- **`useScene()` hook** — access active scene, config, and `navigate()` from within scene components
- **`onNavigate` callback** — integrate with any URL/state management (React Router, Next.js, plain state)
- **`useSceneTransition()` hook** — access transition state for custom loading indicators
- **`meta.worldPosition`** — place scene content at arbitrary world coordinates
- **Auto lookAt** — camera end-rotation computed from worldPosition, seamless OrbitControls handoff
- **Controls delay** — controls mount after transition completes, preventing jitter

### Architecture

```
<SceneRouter>
  └── <Canvas> (persistent, never remounts)
      ├── <SceneCamera>          — parametric interpolation with easeInOut
      ├── <SceneControls>        — mounted only when idle, auto-targets worldPosition
      ├── <ScenePostProcessing>  — effect array composition
      └── <group> × N            — all scenes at worldPosition offsets
```

### Example

```tsx
const scenes = defineScenes({
  home: {
    Component: HomeScene,
    position: [0, 2, 8],
    controls: "orbit",
    transition: { duration: 1.5 },
    meta: { worldPosition: [0, 0, 0] },
  },
  gallery: {
    Component: GalleryScene,
    position: [50, 1, 6],
    controls: "orbit",
    transition: { duration: 2.0 },
    meta: { worldPosition: [50, 0, 0] },
  },
});

<SceneRouter scenes={scenes} activeScene={scene} onNavigate={setScene} />
```
