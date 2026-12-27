import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import orderHandler from './api/order.js'
import cateringHandler from './api/catering.js'
import subscribeHandler from './api/subscribe.js'

const API_ROUTES = {
  '/api/order': orderHandler,
  '/api/catering': cateringHandler,
  '/api/subscribe': subscribeHandler,
}

function localOrderApiPlugin() {
  return {
    name: 'melt-and-mellow-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const cleanUrl = req.url?.split('?')[0]
        const handler = cleanUrl ? API_ROUTES[cleanUrl] : null
        if (!handler) return next()

        const sendJson = (statusCode, payload) => {
          res.statusCode = statusCode
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(payload))
        }

        const expressLikeRes = {
          status(code) {
            return {
              json: (payload) => sendJson(code, payload),
            }
          },
        }

        if (req.method === 'GET') {
          return handler(req, expressLikeRes)
        }

        const chunks = []
        req.on('data', (chunk) => chunks.push(chunk))
        req.on('end', async () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf8')
            req.body = rawBody ? JSON.parse(rawBody) : {}
            await handler(req, expressLikeRes)
          } catch (err) {
            sendJson(400, { ok: false, error: err?.message || 'Invalid JSON' })
          }
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  Object.assign(process.env, env)

  return {
    plugins: [react(), localOrderApiPlugin()],
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-dev-runtime',
        'lucide-react',
        'gsap',
        'gsap/ScrollTrigger',
        'lenis',
      ],
    },
  }
})
