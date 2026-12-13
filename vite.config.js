import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { generate } from './api/_geminiCore.js'

// Serves /api/gemini during `npm run dev`, so local dev works without `vercel dev`.
// GEMINI_API_KEY has no VITE_ prefix, so Vite never puts it in the browser bundle.
function geminiDevApi(apiKey) {
  return {
    name: 'gemini-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/gemini', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        let result
        try {
          result = await generate(JSON.parse(raw || '{}'), apiKey)
        } catch {
          result = { status: 400, data: { error: 'Bad request' } }
        }
        res.statusCode = result.status
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(result.data))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), geminiDevApi(env.GEMINI_API_KEY)],
  }
})
