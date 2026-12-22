import { test } from 'node:test'
import assert from 'node:assert/strict'
import { avaliar, modelo, treino, teste } from '../projetos/triagem/api/dados.ts'
import { palavras, treinar } from '../projetos/triagem/api/modelo.ts'

test('normaliza Unicode e filtra palavras comuns', () => {
  assert.deepEqual(palavras('Meu CARTÃO!!!'.normalize('NFD')), ['cartão'])
  assert.deepEqual(palavras('Meu CARTÃO!!!', false), ['meu', 'cartão'])
})

test('treino e teste são disjuntos', () => {
  const vistos = new Set(treino.map((e) => palavras(e.texto).join(' ')))
  assert.ok(teste.length)
  for (const e of teste) assert.ok(!vistos.has(palavras(e.texto).join(' ')))
})

test('exige exemplos de todas as equipes', () => {
  assert.throws(() => treinar([]))
})

test('classifica as três equipes e normaliza os pesos', () => {
  for (const [texto, equipe] of [
    ['Esqueci a senha', 'acesso'],
    ['Pagar o boleto', 'pagamento'],
    ['Rastrear o pacote', 'entrega'],
  ]) {
    const r = modelo.prever(texto)
    assert.equal(r.destino, equipe)
    assert.ok(Math.abs(r.ranking.reduce((s, e) => s + e.peso, 0) - 1) < 1e-10)
  }
})

test('empate ou ausência de evidência pede revisão', () => {
  for (const texto of ['???', 'Banana azul', 'Preciso alterar o endereço', 'Endereço alterar preciso']) {
    assert.equal(modelo.prever(texto).destino, 'revisão humana')
  }
})

test('as duas avaliações são independentes', () => {
  assert.ok(avaliar(true).vocabulario < avaliar(false).vocabulario)
  assert.equal(modelo.prever('Meu usuário sumiu').destino, 'revisão humana')
  assert.equal(avaliar(false).casos.find((c) => c.texto === 'Meu usuário sumiu')?.previsto, 'entrega')
})
