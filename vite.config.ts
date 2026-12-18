import { readdirSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// In GitHub Actions this is "owner/repo"; Pages serves the site from "/repo/".
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]

// Lets the user drop in photos with any extension, without requests for missing ones.
const focusImages = Object.fromEntries(
  readdirSync(new URL('public/img/focus', import.meta.url))
    .filter((file) => /\.(webp|jpe?g|png)$/.test(file))
    .map((file) => [file.replace(/\..*$/, ''), `img/focus/${file}`]),
)

export default defineConfig({
  define: { __FOCUS_IMAGES__: JSON.stringify(focusImages) },
  base: repo ? `/${repo}/` : '/',
  build: { chunkSizeWarningLimit: 1000 }, // Three.js, loaded only with the player
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeManifestIcons: false, // globPatterns already covers them
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2,bin,mp3}'],
        // The coach's recorded voice is a few MP3s of under 2 MB each.
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Malay only needs the basic Latin subset.
        globIgnores: ['**/*-{cyrillic,greek,vietnamese,latin-ext,cyrillic-ext,greek-ext}-*'],
      },
      manifest: {
        name: 'Senaman Rumah',
        short_name: 'Senaman',
        description: 'Latihan di rumah dengan dumbbell atau tanpa alat',
        lang: 'ms',
        display: 'standalone',
        background_color: '#0f1217',
        theme_color: '#0f1217',
        categories: ['fitness', 'health'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
