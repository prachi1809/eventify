import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The backend runs on port 5001 (see server/.env).
// Port 5000 is avoided on purpose: macOS uses it for AirPlay and answers with 403.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:5001",
    },
  },
});
