import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Avoid separate network round trips for tiny shared icons and utilities.
            { name: "shell", tags: ["$initial"] },
            { name: "shell", test: /lucide-react/, minShareCount: 2 },
          ],
        },
      },
    },
  },

  resolve: {
    alias: {
      "@": path.resolve(
        __dirname,
        "./src",
      ),
    },
  },

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
  },
});