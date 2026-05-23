import type { SceneConfig } from "./types";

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
export function defineScenes(config: Record<string, SceneConfig>): Map<string, SceneConfig> {
  const map = new Map<string, SceneConfig>();
  for (const [key, value] of Object.entries(config)) {
    map.set(key, {
      position: [0, 0, 5],
      rotation: [0, 0, 0],
      controls: "orbit",
      camera: "perspective",
      ...value,
    });
  }
  return map;
}
