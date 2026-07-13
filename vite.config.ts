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
  }
});