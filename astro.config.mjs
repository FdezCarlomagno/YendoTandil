// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://yendotandil.vercel.app',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/gracias'),
      i18n: { defaultLocale: 'es', locales: { es: 'es-AR' } },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // three.js (variante globo) se carga diferido y pesa ~130 KB gz: es esperado.
    build: { chunkSizeWarningLimit: 600 },
  },
});
