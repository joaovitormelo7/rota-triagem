import { readFileSync } from 'node:fs'
import { equipes, type Avaliacao, type Exemplo } from '../tipos.ts'
import { treinar } from './modelo.ts'

function ler(nome: string): Exemplo[] {
  const [cabecalho, ...linhas] = readFileSync('projetos/triagem/' + nome + '.csv', 'utf8')
    .trim()
    .split(/\r?\n/)
  if (cabecalho !== 'categoria,texto') throw new Error('Cabeçalho inválido')
  return linhas.map((linha) => {
    const i = linha.indexOf(',')
    const categoria = equipes.find((c) => c === linha.slice(0, i))
    const texto = linha.slice(i + 1).trim()
    if (!categoria || i < 0 || !texto) throw new Error('Exemplo inválido em ' + nome)
    return { categoria, texto }
  })
}

export const treino = ler('treino')
export const teste = ler('teste')
export const modelo = treinar(treino)

export function avaliar(filtrar: boolean): Avaliacao {
  const classificador = filtrar ? modelo : treinar(treino, false)
  const casos = teste.map((e) => ({ ...e, previsto: classificador.prever(e.texto).destino }))
  const acertos = casos.filter((e) => e.categoria === e.previsto).length
  return { acertos, casos, vocabulario: classificador.vocabulario }
}
