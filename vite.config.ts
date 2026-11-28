import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api/spf": {
        target: "https://api-rekrutmen.bkn.go.id",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/spf/, "/portal/api/spf"),
      },
    },
  },
  preview: {
    proxy: {
      "/api/spf": {
        target: "https://api-rekrutmen.bkn.go.id",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/spf/, "/portal/api/spf"),
      },
    },
  },
});
