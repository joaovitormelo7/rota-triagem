import { equipes, type Exemplo, type Resultado } from '../tipos.ts'

const comuns = new Set(
  'a o e em do da de no na à ao meu minha por com como uma um não quero está'.split(' '),
)

export function palavras(texto: string, filtrar = true) {
  const termos =
    texto
      .normalize('NFC')
      .toLowerCase()
      .match(/\p{L}+/gu) ?? []
  return termos.filter((p) => !filtrar || !comuns.has(p))
}

// Naive Bayes multinomial. Cada equipe aprende uma distribuição de palavras.
export function treinar(exemplos: Exemplo[], filtrar = true) {
  const vocabulario = new Set<string>()
  const classes = equipes.map((equipe) => {
    const documentos = exemplos.filter((e) => e.categoria === equipe)
    if (!documentos.length) throw new Error('Inclua exemplos de ' + equipe)
    const termos = documentos.flatMap((e) => palavras(e.texto, filtrar))
    const contagem = new Map<string, number>()
    for (const termo of termos) {
      vocabulario.add(termo)
      contagem.set(termo, (contagem.get(termo) ?? 0) + 1)
    }
    return { equipe, contagem, total: termos.length, prior: documentos.length / exemplos.length }
  })
  if (!vocabulario.size) throw new Error('Treino sem palavras úteis')

  function prever(texto: string): Resultado {
    const termos = palavras(texto, filtrar).filter((p) => vocabulario.has(p))
    if (!termos.length) return { destino: 'revisão humana', termos: [], ranking: [] }

    // Suavização de Laplace e soma em escala logarítmica.
    const scores = classes
      .map(({ equipe, prior, contagem, total }) => {
        const score = termos.reduce(
          (soma, p) => soma + Math.log(((contagem.get(p) ?? 0) + 1) / (total + vocabulario.size)),
          Math.log(prior),
        )
        return { equipe, score }
      })
      .sort((a, b) => b.score - a.score)

    const pesos = scores.map((c) => Math.exp(c.score - scores[0].score))
    const soma = pesos.reduce((a, b) => a + b, 0)
    const ranking = scores.map((c, i) => ({ equipe: c.equipe, peso: pesos[i] / soma }))
    // Empates numéricos não devem depender da ordem das equipes.
    const destino = ranking[0].peso - ranking[1].peso < 1e-10 ? 'revisão humana' : ranking[0].equipe
    return { destino, termos: [...new Set(termos)], ranking }
  }
  return { prever, vocabulario: vocabulario.size }
}
