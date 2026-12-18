import { execSync } from 'node:child_process'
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

/** "2026.12.18-1220": the date and time of the last commit, so every push gets a new number by itself. */
function appVersion() {
  if (process.env.APP_VERSION) return process.env.APP_VERSION
  try {
    return execSync('git log -1 --format=%cd --date=format:%Y.%m.%d-%H%M', { encoding: 'utf8' }).trim()
  } catch {
    return new Date().toISOString().slice(0, 16).replace(/-/g, '.').replace('T', '-').replace(':', '')
  }
}
const version = appVersion()

export default defineConfig({
  define: { __FOCUS_IMAGES__: JSON.stringify(focusImages), __APP_VERSION__: JSON.stringify(version) },
  base: repo ? `/${repo}/` : '/',
  build: { chunkSizeWarningLimit: 1000 }, // Three.js, loaded only with the player
  plugins: [
    react(),
    {
      // The update notice reads the new version's number from here.
      name: 'version-file',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version }) })
      },
    },
    tailwindcss(),
    VitePWA({
      registerType: 'prompt', // the update notice asks before reloading, so a workout is never cut off
      injectRegister: false, // UpdateNotice registers it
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
