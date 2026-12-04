import { defineConfig } from "vite";

/** Splits heavy 3D vendor libraries (Three.js, VRM) into cacheable browser chunks. */
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("@pixiv/three-vrm")) return "vrm-vendor";
          if (id.includes("node_modules/three")) return "three-vendor";
        },
      },
    },
  },
});
