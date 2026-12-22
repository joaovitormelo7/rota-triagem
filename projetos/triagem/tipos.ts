export const equipes = ['acesso', 'pagamento', 'entrega'] as const
export type Equipe = (typeof equipes)[number]
export type Destino = Equipe | 'revisão humana'
export type Exemplo = { categoria: Equipe; texto: string }
export type Resultado = {
  destino: Destino
  termos: string[]
  ranking: { equipe: Equipe; peso: number }[]
}
export type Avaliacao = {
  acertos: number
  vocabulario: number
  casos: (Exemplo & { previsto: Destino })[]
}
export type Resumo = {
  banco: 'Memória' | 'PostgreSQL'
  total: number
  confirmadas: number
}
