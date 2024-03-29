import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],
  server: {
    watch: {
      usePolling: true,
    },
    host: true,
    port: 3000,  // Initially 5173
    strictPort: true,
  },
  build: {
    chunkSizeWarningLimit: 1000,
  },
  resolve: {
    alias: {
      "~shared": path.resolve(__dirname, "src/shared"),
      "~api": path.resolve(__dirname, "src/features/api"),
      "~auth": path.resolve(__dirname, "src/features/auth"),
      "~components": path.resolve(__dirname, "src/components"),
      "~pages": path.resolve(__dirname, "src/pages"),
      "~store": path.resolve(__dirname, "src/shared/store"),
      "~types": path.resolve(__dirname, "src/shared/types"),
      "~assets": path.resolve(__dirname, "src/assets"),
    },
  },
});
