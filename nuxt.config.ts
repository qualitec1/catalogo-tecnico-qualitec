// WebSocket handling is done via the app/plugins/supabase.ts plugin (uses 'ws' on server-side)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  srcDir: 'app',
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],
  routeRules: {
    '/gestao/pendencias-white-martin': { redirect: { to: '/gestao/pendencias-white-martins', statusCode: 301 } },
    '/pendencias-white-martin': { redirect: { to: '/gestao/pendencias-white-martins', statusCode: 301 } }
  },
  app: {
    head: {
      title: 'Qualitec Industrial | Catálogo Técnico',
      meta: [
        { name: 'viewport', content: 'width=1280, initial-scale=0.3, minimum-scale=0.1, maximum-scale=5.0, user-scalable=yes' }
      ],
      link: [
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@600;700&family=Inter:wght@400;500;600&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap'
        }
      ]
    }
  },
  runtimeConfig: {
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    // Endereço do pacote 3D, publicado à parte. Vazio desliga os botões "Visualizar em 3D".
    // As prévias da Vercel usam o pacote de teste; o site publicado usa o de produção.
    modelos3dUrl: process.env.MODELOS_3D_URL ?? `https://${process.env.VERCEL_ENV === 'preview' ? 'teste.' : ''}qualitec-3d.pages.dev`,
    r2: {
      accountId: process.env.R2_ACCOUNT_ID,
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      bucketName: process.env.R2_BUCKET_NAME,
      endpoint: process.env.R2_ENDPOINT,
      publicUrl: process.env.R2_PUBLIC_URL
    },
    public: {
      supabaseUrl: process.env.SUPABASE_URL || '',
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || ''
    }
  },
  vite: {
    optimizeDeps: {
      include: ['jspdf', 'qrcode']
    },
    server: {
      watch: {
        ignored: ['**/node_modules/**', '**/.git/**', '**/.nuxt/**', '**/.output/**', '**/.gemini/**']
      }
    }
  }
})