import { avaliar } from './dados.ts'

for (const filtrar of [true, false]) {
  const { casos, acertos, vocabulario } = avaliar(filtrar)
  console.log(
    filtrar ? 'Com filtro' : 'Sem filtro',
    '·',
    vocabulario,
    'termos ·',
    acertos,
    '/',
    casos.length,
  )
  console.table(casos.filter((c) => c.categoria !== c.previsto))
}
