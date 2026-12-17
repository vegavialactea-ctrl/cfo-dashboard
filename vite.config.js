import { defineConfig } from "vite";
import { seal } from "./seal.mjs";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react(), { name: "seal-panel", apply: "build", closeBundle: seal }],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8787",
        changeOrigin: true,
      },
    },
  },
});
