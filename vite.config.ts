import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: [
      "unabrasive-sleekiest-edgar.ngrok-free.dev"
    ],
    proxy: {
      "/api": {
        target: "http://localhost:5283",
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("recharts") || id.includes("d3-") || id.includes("victory-vendor")) {
            return "charts";
          }

          if (id.includes("@mui") || id.includes("@emotion")) {
            return "mui";
          }

          if (
            id.includes("react-hook-form") ||
            id.includes("@hookform/resolvers") ||
            id.includes("/zod/")
          ) {
            return "forms";
          }

          return undefined;
        }
      }
    }
  }
});
