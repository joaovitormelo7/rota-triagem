import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { PGlite } from '@electric-sql/pglite'
import { responder } from '../projetos/triagem/api/rotas.ts'
import { criarTabela, memoria, postgres } from '../projetos/triagem/api/feedback.ts'

function cliente() {
  const registro = memoria()
  return async (url: string, corpo?: unknown, tipo = 'application/json') => {
    const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(corpo ?? {}))]), {
      url: '/api/' + url,
      method: corpo ? 'POST' : 'GET',
      headers: { 'content-type': tipo },
    })
    let status = 0
    let dados: unknown
    const res = {
      writeHead(codigo: number) {
        status = codigo
      },
      end(json: string) {
        dados = JSON.parse(json)
      },
    }
    await responder(req as IncomingMessage, res as unknown as ServerResponse, registro)
    return { status, dados }
  }
}

test('API rejeita conteúdo inválido e rotas inexistentes', async () => {
  const chamar = cliente()
  assert.equal((await chamar('triagem', { texto: ' ' })).status, 400)
  assert.equal((await chamar('triagem', { texto: 'a'.repeat(501) })).status, 400)
  assert.equal((await chamar('triagem', { texto: 'a'.repeat(9000) })).status, 413)
  assert.equal((await chamar('triagem', {}, 'text/plain')).status, 415)
  assert.equal((await chamar('feedback', { texto: 'senha', equipe: 'outra' })).status, 400)
  assert.equal((await chamar('outra')).status, 404)
})

test('API classifica, recalcula a previsão ao salvar e resume revisões', async () => {
  const chamar = cliente()
  const texto = 'Rastrear a entrega'
  const resultado = await chamar('triagem', { texto })
  assert.equal(resultado.status, 200)
  assert.ok(resultado.dados && typeof resultado.dados === 'object' && 'destino' in resultado.dados)
  assert.equal(resultado.dados.destino, 'entrega')
  assert.equal((await chamar('feedback', { texto, previsto: 'acesso', equipe: 'entrega' })).status, 201)
  assert.deepEqual((await chamar('feedback')).dados, { banco: 'Memória', total: 1, confirmadas: 1 })
  assert.equal((await chamar('avaliacao?filtro=0')).status, 200)
})

test('PostgreSQL registra só os rótulos e metadados, com SQL validado no PGlite', async () => {
  const db = new PGlite()
  try {
    await db.exec(criarTabela)
    const banco = postgres((sql, args) => db.query(sql, args))
    await banco.registrar('acesso', 'acesso')
    await banco.registrar('revisão humana', 'entrega')
    assert.deepEqual(await banco.resumo(), { banco: 'PostgreSQL', total: 2, confirmadas: 1 })
    const r = await db.query('SELECT * FROM rota_feedback')
    assert.deepEqual(
      r.fields.map((f) => f.name),
      ['id', 'criado_em', 'previsto', 'correto'],
    )
  } finally {
    await db.close()
  }
})
