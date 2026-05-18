import federation from "@originjs/vite-plugin-federation";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "dashboardApp",
      filename: "remoteEntry.js",
      exposes: {
        "./Router": "./src/pages/router.tsx",
        "./DashboardRouter": "./src/modules/dashboards/index.tsx",
        "./reducerMapper": "./src/services/reducerMapper.ts",
        "./sagaMapper": "./src/services/sagaMapper.ts",
        // Expose SiteOnboarding for host app
        "./SiteOnboarding": "./src/modules/settings/site-onboarding/index.tsx",
      },
      shared: ["react", "react-dom", "react-redux", "react-router-dom", "react-datasheet-grid", "react-quill", "@reduxjs/toolkit"],
    }),
  ],
  css: {
    postcss: path.resolve(__dirname, "./postcss.config.js"), // explicitly reference if needed
  },
  envPrefix: "TB_",
  base: "/budget-management",
  server: {
    port: 5184,
    cors: true, // recommended for MF local dev
  },
  preview: {
    port: 4184,
  },
  build: {
    target: "esnext",
    minify: "esbuild",
    sourcemap: true, // Enables debugging across federated boundaries
    cssCodeSplit: false, // ✅ Enable for cleaner builds with prefixed CSS
    modulePreload: false, // Disable since it can interfere with MF loading order
    rollupOptions: {
      output: {
        manualChunks: undefined, // Disable automatic chunk splitting
      },
    },
  },
});
