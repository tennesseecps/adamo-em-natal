import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

function localEnrichment(): Plugin {
  const candidate =
    'E:/backups/adamo-em-natal/enrichment-public-candidate-v2.json'

  const expectedHash =
    '37E8031B6DD0135288B4D9F9EF9A85B78838F4A6EB2D0A9A85D7259936A44903'

  return {
    name: 'local-enrichment',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0]

        if (
          path !== '/adamo-em-natal/__local-enrichment' &&
          path !== '/__local-enrichment'
        ) {
          next()
          return
        }

        if (req.method !== 'GET') {
          res.statusCode = 405
          res.end()
          return
        }

        try {
          const data = await readFile(candidate)
          const hash = createHash('sha256')
            .update(data)
            .digest('hex')
            .toUpperCase()

          if (hash !== expectedHash) {
            res.statusCode = 409
            res.end()
            return
          }

          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(data)
        } catch {
          res.statusCode = 404
          res.end()
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localEnrichment()],
  base: '/adamo-em-natal/',
})
