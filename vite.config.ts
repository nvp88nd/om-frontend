import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

const apiBaseUrl = process.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      {
        find: '@',
        replacement: path.resolve(__dirname, 'src'),
      },
    ],
  },
  server: {
    watch: {
      usePolling: true,
    },
    proxy: {
      '/api': {
        target: apiBaseUrl,
        changeOrigin: true,
      },
      '/uploads': {
        target: apiBaseUrl,
        changeOrigin: true,
      },
    },
  },
});
