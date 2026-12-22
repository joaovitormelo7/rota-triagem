import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import { conectar } from './projetos/triagem/api/feedback.ts'
import { responder } from './projetos/triagem/api/rotas.ts'

async function montarApi(servidor: ViteDevServer | PreviewServer) {
  const { registro, fechar } = await conectar(process.env.ROTA_DATABASE_URL)
  servidor.httpServer?.once('close', () => {
    void fechar()
  })
  servidor.middlewares.use((req, res, next) => {
    if (!req.url?.startsWith('/api/')) return next()
    void responder(req, res, registro)
  })
}

export default defineConfig({
  root: 'projetos/triagem/web',
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  plugins: [{ name: 'rota-api', configureServer: montarApi, configurePreviewServer: montarApi }],
})
