
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const proxy = {}

  if (
    env.SUPABASE_URL &&
    env.SUPABASE_PUBLISHABLE_KEY &&
    env.DEV_API_TOKEN
  ) {
    proxy['/api/chat-data'] = {
      target: env.SUPABASE_URL,
      changeOrigin: true,
      secure: true,

      rewrite: () => '/functions/v1/chat-data',

      configure(proxy) {
        proxy.on('proxyReq', (proxyReq) => {
          proxyReq.setHeader(
            'apikey',
            env.SUPABASE_PUBLISHABLE_KEY
          )

          proxyReq.setHeader(
            'x-dev-token',
            env.DEV_API_TOKEN
          )
        })
      }
    }
  }

  return {
    base: '/claude-web-client/',
    server: {
      proxy
    }
  }
})
