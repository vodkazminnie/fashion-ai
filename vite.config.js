import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** Echo client logs to the terminal during `npm run dev`. */
function fashionAiDevLogPlugin() {
  return {
    name: 'fashion-ai-dev-log',
    configureServer(server) {
      server.middlewares.use('/__fa_log', (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          try {
            const j = JSON.parse(body || '{}')
            const level = j.level ?? 'info'
            const msg = j.msg ?? ''
            const d = j.data
            if (
              d &&
              typeof d === 'object' &&
              typeof /** @type {{ body?: unknown }} */ (d).body === 'string'
            ) {
              const meta = { ...d }
              const rawBody = /** @type {{ body: string }} */ (d).body
              delete meta.body
              const head = `[FashionAI][terminal][${level}] ${msg} ${JSON.stringify(meta)}`
              if (level === 'error') console.error(head)
              else if (level === 'warn') console.warn(head)
              else console.info(head)
              if (level === 'error') console.error(rawBody)
              else if (level === 'warn') console.warn(rawBody)
              else console.info(rawBody)
            } else {
              const data =
                d !== undefined && d !== null
                  ? ` ${typeof d === 'string' ? d : JSON.stringify(d)}`
                  : ''
              const line = `[FashionAI][terminal][${level}] ${msg}${data}`
              if (level === 'error') console.error(line)
              else if (level === 'warn') console.warn(line)
              else console.info(line)
            }
          } catch {
            console.warn('[FashionAI][terminal] bad log payload')
          }
          res.statusCode = 204
          res.end()
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), fashionAiDevLogPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    allowedHosts: [
      '5a17-2405-201-6812-285-4050-6b3a-c496-c41d.ngrok-free.app',
      // Leading dot: allow any *.ngrok-free.app tunnel URL in dev
      '.ngrok-free.app',
    ],
  },
})
