import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// In GitHub Actions this is "owner/repo"; Pages serves the site from "/repo/".
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]

export default defineConfig({
  base: repo ? `/${repo}/` : '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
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
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
})
