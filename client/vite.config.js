import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],

  envPrefix: 'VITE_',

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // Debug
  configResolved(config) {
    console.log("Vite Root:", config.root);
    console.log("Env Dir:", config.envDir);
  },
});