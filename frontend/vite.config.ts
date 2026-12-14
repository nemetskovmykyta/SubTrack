import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { mockarooPlugin } from "../backend/mockApi";

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), mockarooPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
