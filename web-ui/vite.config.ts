import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: { include: ['@drawx/shared-types > elkjs/lib/elk.bundled.js'] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/@xyflow/') || id.includes('/d3-')) return 'canvas';
        },
      },
    },
  },
  server: { port: 3000 },
});
