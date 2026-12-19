import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';
import { buildDefine } from '../../build-info';

// Work Ouch hub. Hosted at the root of its own Firebase Hosting site.
export default defineConfig({
  define: buildDefine(),
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Work Ouch',
        short_name: 'Work Ouch',
        description: 'Track workouts across Breathing, HIIT, UAP and Strength',
        theme_color: '#0b1220',
        background_color: '#FFF4EC',
        display: 'standalone',
        orientation: 'portrait',
        id: '/',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        // /__/ is Firebase Auth's redirect handler: never serve the app shell there (pattern §7).
        navigateFallbackDenylist: [/^\/__\//, /\.[^/]+$/],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
