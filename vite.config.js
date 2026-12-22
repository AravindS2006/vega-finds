import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Use VITE_BASE_PATH for GitHub Pages subpath (e.g., '/vega-finds/'), default to '/'
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // Self-destroying SW immediately unregisters any stale cached service worker
      // so users always receive the latest live build without getting stuck on old versions.
      selfDestroying: true,
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'Vega Finds — Tamil Nadu Essentials & Link Tool',
        short_name: 'Vega Finds',
        description: 'Curated Tamil Nadu daily essentials and instant Amazon.in affiliate referral links.',
        theme_color: '#1B4332',
        background_color: '#FAF8F4',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: base,
        scope: base,
        icons: [
          {
            src: `${base}icons/icon-192.png`,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: `${base}icons/icon-512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ],
        share_target: {
          action: `${base}studio`,
          method: 'GET',
          params: {
            title: 'title',
            text: 'text',
            url: 'url'
          }
        }
      }
    })
  ]
});
