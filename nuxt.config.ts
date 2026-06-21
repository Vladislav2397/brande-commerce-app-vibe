import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/shared/styles/main.scss'],

  alias: {
    '@shared': fileURLToPath(new URL('./app/shared', import.meta.url)),
    '@entities': fileURLToPath(new URL('./app/entities', import.meta.url)),
    '@features': fileURLToPath(new URL('./app/features', import.meta.url)),
    '@widgets': fileURLToPath(new URL('./app/widgets', import.meta.url)),
  },

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || '',
    sessionSecret: process.env.SESSION_SECRET || 'dev-secret-change-me',
    adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
    public: {
      appName: process.env.NUXT_PUBLIC_APP_NAME || 'Brande Shop',
    },
  },

  app: {
    head: {
      title: 'Brande Shop',
    },
  },

  nitro: {
    externals: {
      external: ['pg', 'pg-native'],
    },
  },

  routeRules: {
    '/admin/**': {
      ssr: false,
      headers: {
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      },
    },
    '/api/**': {
      headers: {
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      },
    },
  },
})
