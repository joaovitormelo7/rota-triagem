import type { IncomingMessage, ServerResponse } from 'node:http'
import { avaliar, modelo } from './dados.ts'
import { equipes } from '../tipos.ts'
import type { Registro } from './feedback.ts'

export async function responder(req: IncomingMessage, res: ServerResponse, registro: Registro) {
  function enviar(status: number, dados: unknown) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    res.end(JSON.stringify(dados))
  }

  const url = new URL(req.url ?? '/', 'http://localhost')
  try {
    if (req.method === 'GET' && url.pathname === '/api/avaliacao') {
      return enviar(200, avaliar(url.searchParams.get('filtro') !== '0'))
    }
    if (req.method === 'GET' && url.pathname === '/api/feedback') {
      return enviar(200, await registro.resumo())
    }
    if (req.method !== 'POST' || !['/api/triagem', '/api/feedback'].includes(url.pathname)) {
      return enviar(404, { erro: 'Rota inexistente.' })
    }
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
      return enviar(415, { erro: 'Envie JSON.' })
    }
    const partes = []
    let bytes = 0
    for await (const parte of req) {
      bytes += parte.length
      if (bytes > 8192) return enviar(413, { erro: 'Conteúdo muito grande.' })
      partes.push(parte)
    }
    const corpo = JSON.parse(Buffer.concat(partes).toString())
    const texto = corpo?.texto
    if (typeof texto !== 'string' || !texto.trim() || texto.length > 500) {
      return enviar(400, { erro: 'Escreva uma mensagem de até 500 caracteres.' })
    }
    const resultado = modelo.prever(texto)
    if (url.pathname === '/api/triagem') return enviar(200, resultado)

    const equipe = equipes.find((e) => e === corpo.equipe)
    if (!equipe) return enviar(400, { erro: 'Escolha uma equipe válida.' })
    await registro.registrar(resultado.destino, equipe)
    enviar(201, { salvo: true })
  } catch (erro) {
    if (erro instanceof SyntaxError) return enviar(400, { erro: 'JSON inválido.' })
    enviar(500, { erro: 'Não foi possível concluir a operação.' })
  }
}
