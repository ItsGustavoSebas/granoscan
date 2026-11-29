import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa: la app funciona en cualquier carpeta (Cloudflare Pages, GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
});
