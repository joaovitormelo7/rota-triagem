import { useEffect, useState } from 'react'
import { CircleCheck, CircleHelp, CircleX } from 'lucide-react'
import type { Avaliacao as Dados, Resumo } from '../tipos.ts'
import { avaliar, nomes, percentual, resumo } from './api.ts'

export function Avaliacao() {
  const [filtro, setFiltro] = useState(true)
  const [dados, setDados] = useState<Dados>()
  const [revisoes, setRevisoes] = useState<Resumo>()
  const [erro, setErro] = useState(false)

  useEffect(() => {
    let ativo = true
    setErro(false)
    setDados(undefined)
    Promise.all([avaliar(filtro), resumo()])
      .then(([avaliacao, feedback]) => {
        if (!ativo) return
        setDados(avaliacao)
        setRevisoes(feedback)
      })
      .catch(() => {
        if (ativo) setErro(true)
      })
    return () => {
      ativo = false
    }
  }, [filtro])

  return (
    <>
      <h1>Avaliação do modelo</h1>
      <p className="subtitulo">Compare a sugestão do Rota com a equipe esperada em cada exemplo.</p>
      <section className="painel avaliacao">
        <div className="titulo">
          <h2>Chamados de teste</h2>
          <label>
            <input type="checkbox" checked={filtro} onChange={(e) => setFiltro(e.target.checked)} />
            Remover palavras comuns
          </label>
        </div>
        {erro && <p role="alert">Não foi possível carregar os resultados.</p>}
        {!erro && !dados && <p>Carregando…</p>}
        {dados && revisoes && <Resultados dados={dados} revisoes={revisoes} />}
      </section>
    </>
  )
}

function Resultados({ dados, revisoes }: { dados: Dados; revisoes: Resumo }) {
  return (
    <>
      <div className="metricas">
        <div>
          Acurácia<strong>{percentual(dados.acertos / dados.casos.length)}</strong>
        </div>
        <div>
          Acertos
          <strong>
            {dados.acertos} de {dados.casos.length}
          </strong>
        </div>
        <div>
          Vocabulário<strong>{dados.vocabulario} termos</strong>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Mensagem</th>
            <th>Esperado</th>
            <th>Sugestão</th>
          </tr>
        </thead>
        <tbody>
          {dados.casos.map(({ texto, categoria, previsto }) => (
            <tr key={texto}>
              <td>{texto}</td>
              <td>{nomes[categoria]}</td>
              <td>
                {categoria === previsto ? (
                  <CircleCheck className="acerto" />
                ) : previsto === 'revisão humana' ? (
                  <CircleHelp />
                ) : (
                  <CircleX className="erro" />
                )}
                {nomes[previsto]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {revisoes.total
          ? `${revisoes.confirmadas} de ${revisoes.total} sugestões confirmadas`
          : 'Nenhuma revisão salva'}{' '}
        · {revisoes.banco}
      </p>
    </>
  )
}
