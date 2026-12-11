import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // relative paths so the build works inside the Capacitor app
  server: {
    // file events are unreliable on this drive; ignore generated folders
    watch: { usePolling: true, interval: 300, ignored: ['**/android/**', '**/dist/**', '**/resources/**'] },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'js', // keep code apart from public/assets art
    chunkSizeWarningLimit: 2000, // Phaser is one large chunk
  },
});
