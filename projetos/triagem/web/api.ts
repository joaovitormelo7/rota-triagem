import type { Avaliacao, Equipe, Resultado, Resumo } from '../tipos.ts'

export const nomes = {
  acesso: 'Acesso',
  pagamento: 'Pagamento',
  entrega: 'Entrega',
  'revisão humana': 'Revisão humana',
}

export function percentual(valor: number) {
  return (valor * 100).toFixed(1).replace('.', ',') + '%'
}

async function consultar<T>(rota: string, dados?: object): Promise<T> {
  const resposta = await fetch(
    '/api/' + rota,
    dados && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    },
  )
  if (!resposta.ok) throw new Error('Falha em ' + rota)
  return resposta.json()
}

export const classificar = (texto: string) => consultar<Resultado>('triagem', { texto })
export const revisar = (texto: string, equipe: Equipe) => consultar('feedback', { texto, equipe })
export const resumo = () => consultar<Resumo>('feedback')
export const avaliar = (filtro: boolean) => consultar<Avaliacao>('avaliacao?filtro=' + Number(filtro))
