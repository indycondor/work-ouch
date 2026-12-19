import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';
import { buildDefine } from '../../build-info';

// Standalone Challenges app: the same module the hub shows at /challenges, for sharing on its own.
export default defineConfig({
  define: buildDefine(),
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Work Ouch: Challenges',
        short_name: 'Challenges',
        description: 'Challenges, part of Work Ouch',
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
