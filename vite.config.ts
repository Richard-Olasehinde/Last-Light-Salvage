import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: { host: "0.0.0.0", allowedHosts: true },
  preview: { host: "0.0.0.0", allowedHosts: true },
  build: { target: "es2022", sourcemap: false, assetsDir: "assets" },
  define: {
    __BUILD_ID__: JSON.stringify(process.env.BUILD_ID ?? "milestone-01-dev"),
  },
});
