import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === "build" ? "/r3f-scene-router/" : "/",
  build: {
    outDir: "docs",
  },
  resolve: {
    alias: {
      "r3f-scene-router": "/src/index.ts",
    },
  },
}));
