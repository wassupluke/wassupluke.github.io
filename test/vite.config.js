import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { imageSize } from 'image-size';

// Photo dimensions, so the gallery can lay out before any image loads
const dir = new URL('../images/photography/', import.meta.url);
const sizes = Object.fromEntries(
  readdirSync(dir).map(f => {
    const { width, height } = imageSize(readFileSync(new URL(f, dir)));
    return [f, [width, height]];
  })
);

export default defineConfig({
  base: '/test/',
  plugins: [react()],
  define: { __PHOTO_SIZES__: JSON.stringify(sizes) },
  server: { fs: { allow: ['..'] } }
});
