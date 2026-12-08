import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

// `--mode native`: build para la app Android (Capacitor). Todo va dentro de la APK: sin service worker.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    preact(),
    mode !== 'native' &&
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
        manifest: {
          name: 'T-Rex Puzzle',
          short_name: 'T-Rex Puzzle',
          description: 'Puzzles con tus fotos para T-Reneitor',
          lang: 'es',
          display: 'fullscreen',
          orientation: 'any',
          background_color: '#fff6e0',
          theme_color: '#4caf50',
          start_url: './',
          scope: './',
          icons: [
            { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },
      }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
}));
