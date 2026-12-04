import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: './',
  devtools: {
    apply: 'serve',
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/three')) return 'three';
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Iteration v17 : proxy des appels `/api/*` vers le service SQLite local
    // (docker/wishes/server.js, port 4000). Évite CORS en dev — mêmes URLs
    // qu'en prod derrière Traefik.
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
