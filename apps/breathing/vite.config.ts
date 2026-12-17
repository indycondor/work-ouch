import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

// Hosted at the site root (Firebase Hosting per the pattern).
const base = '/';

// Phone-first, installable, offline-capable PWA (BRD §8).
export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Work Ouch: Breathing',
        short_name: 'Breathing',
        description: 'IMST breathing protocol + weekly training plan',
        theme_color: '#0b1220',
        background_color: '#0b1220',
        display: 'standalone',
        orientation: 'portrait',
        // Scope/start under the deploy base so the installed app opens correctly
        // whether it lives at '/' or '/<repo>/'.
        id: base,
        start_url: base,
        scope: base,
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Offline-first: all core flows work without network (BRD §8).
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Serve the app shell for client-side routes when installed/offline.
        navigateFallback: `${base}index.html`,
        // /__/ is excluded for Firebase Auth's redirect handler (pattern §7).
        navigateFallbackDenylist: [/\.[^/]+$/, /^\/__\//],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
