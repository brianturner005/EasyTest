import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/flows": "http://localhost:4000",
      "/runs": "http://localhost:4000",
      "/test-selector": "http://localhost:4000",
      "/screenshots": "http://localhost:4000",
    },
  },
});
