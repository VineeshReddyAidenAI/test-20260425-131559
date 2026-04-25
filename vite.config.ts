import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// Server-side proxy so /api/* calls are forwarded to the UOI
// BFF from Vite — browser sees same-origin, no CORS check.
const proxy = {
  '/api': {
    target: 'https://agent.mck.aidendigital.com',
    changeOrigin: true,
    secure: true,
  },
};

export default defineConfig({
  preview: { host: '0.0.0.0', port: 6464, strictPort: true,
    proxy: {
      '/api': {
        target: 'https://agent.mck.aidendigital.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  server: { host: '0.0.0.0', port: 6464, strictPort: true,
    proxy: {
      '/api': {
        target: 'https://agent.mck.aidendigital.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  
  
});
