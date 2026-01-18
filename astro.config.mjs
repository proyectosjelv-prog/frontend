// frontend/astro.config.mjs
import { defineConfig } from 'astro/config';
import node from '@astrojs/node'; // <--- Esto ya funcionará porque instalamos el paquete

export default defineConfig({
  output: 'server', // <--- Esto activa el modo SSR (Server Side Rendering)
  adapter: node({
    mode: 'standalone',
  }),
});