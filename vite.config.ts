import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { pwaPlugin } from './pwa/vite-plugin';

// BASE_PATH: "/" for a custom domain, "/dil-koprusu/" for the github.io address (the workflow decides).
const basePath = process.env.BASE_PATH || '/';
const port = Number(process.env.PORT || 4280);

export default defineConfig({
  base: basePath.endsWith('/') ? basePath : `${basePath}/`,
  plugins: [react(), tailwindcss(), pwaPlugin()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  build: { outDir: path.resolve(import.meta.dirname, 'dist'), emptyOutDir: true },
  server: { port, strictPort: true, host: '0.0.0.0' },
  preview: { port, host: '0.0.0.0' },
});
