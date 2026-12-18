/// <reference types="vite-plugin-pwa/react" />

/** Focus id -> path under public/, for the photos that exist. Defined in vite.config.ts. */
declare const __FOCUS_IMAGES__: Record<string, string | undefined>

/** This build's version, e.g. "2026.12.18-1220". Defined in vite.config.ts. */
declare const __APP_VERSION__: string
