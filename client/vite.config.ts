import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Jnanaganga - ಜ್ಞಾನಗಂಗಾ',
        short_name: 'Jnanaganga',
        description: 'Digital library and knowledge-sharing platform for school students',
        theme_color: '#16285f',
        background_color: '#fbf8f1',
        display: 'standalone',
        start_url: '/',
        lang: 'kn',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        globPatterns: ['**/*.{js,css,html,svg,png}'],  // fonts are cached on first use instead, to keep the first download small
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            // read-only API data: fresh when online, last copy when offline
            urlPattern: ({ url, request }) => request.method === 'GET' && url.pathname.startsWith('/api/') && !url.pathname.startsWith('/api/auth') && !url.pathname.startsWith('/api/media'),
            handler: 'NetworkFirst',
            options: { cacheName: 'jg-api', networkTimeoutSeconds: 5, expiration: { maxEntries: 120, maxAgeSeconds: 86400 }, cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: { cacheName: 'jg-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 365 * 86400 }, cacheableResponse: { statuses: [0, 200] } },
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: { cacheName: 'jg-images', matchOptions: { ignoreSearch: true }, expiration: { maxEntries: 80, maxAgeSeconds: 7 * 86400 }, cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    }),
  ],
  server: { port: 5173, proxy: { '/api': 'http://localhost:4000' } },
  build: { chunkSizeWarningLimit: 900 },
});
