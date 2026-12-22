import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ChartNoAxesColumn,
  Check,
  CircleCheck,
  CreditCard,
  GitFork,
  Inbox,
  KeyRound,
  MessageSquareText,
  Package,
  ScanText,
  UserRoundCheck,
  X,
} from 'lucide-react'
import {
  equipes,
  type Avaliacao,
  type Destino,
  type Equipe,
  type Resultado,
  type Resumo,
} from '../tipos.ts'
import '@fontsource-variable/manrope/index.css'
import './estilo.css'

const nomes = {
  acesso: 'Acesso',
  pagamento: 'Pagamento',
  entrega: 'Entrega',
  'revisão humana': 'Revisão humana',
}
const icones = {
  acesso: KeyRound,
  pagamento: CreditCard,
  entrega: Package,
  'revisão humana': UserRoundCheck,
}
const exemplos = [
  ['Acesso', 'Não consigo recuperar a senha da minha conta.'],
  ['Pagamento', 'Fiz uma compra ontem e recebi uma cobrança duplicada no cartão.'],
  ['Entrega', 'Meu pedido ainda não chegou. Como posso rastrear o pacote?'],
  ['Ambíguo', 'Preciso alterar o endereço.'],
]
const porcentagem = (n: number) => (n * 100).toFixed(1).replace('.', ',') + '%'

async function api<T>(rota: string, dados?: object): Promise<T> {
  const resposta = await fetch(
    '/api/' + rota,
    dados
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dados),
        }
      : undefined,
  )
  if (!resposta.ok) throw new Error('Erro na API')
  return resposta.json()
}

function Sugestao({ resultado }: { resultado: Resultado | null }) {
  if (!resultado)
    return (
      <section className="cartao vazio">
        <ScanText size={42} />
        <h2>Aguardando análise</h2>
        <p>Classifique a mensagem para ver os pesos por equipe.</p>
      </section>
    )
  const { destino, termos, ranking } = resultado
  const Icone = icones[destino]
  return (
    <section className="cartao resultado" aria-live="polite">
      <div className="destaque">
        <svg className="trilhas" viewBox="0 0 240 140" fill="none" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              stroke="currentColor"
              d={`M${5 + 14 * i} 155 v-28 q0 -20 20 -20 h25 q20 0 20 -20 v-30 q0 -20 20 -20 h22 q20 0 20 -20 v-30`}
            />
          ))}
          <circle cx="137" cy="80" r="5" />
          <circle cx="188" cy="37" r="5" />
          <circle cx="85" cy="107" r="5" />
        </svg>
        <span className="simbolo">
          <Icone size={28} />
        </span>
        <div>
          <small>Equipe sugerida</small>
          <h2>{nomes[destino]}</h2>
        </div>
      </div>
      <div className="detalhes">
        <h3>Peso por equipe</h3>
        {ranking.map(({ equipe, peso }) => (
          <div className="linha" key={equipe}>
            {nomes[equipe]}
            <div className="trilho">
              <div className={equipe} style={{ width: peso * 100 + '%' }} />
            </div>
            <b>{porcentagem(peso)}</b>
          </div>
        ))}
        {destino === 'revisão humana' && (
          <p>
            {termos.length
              ? 'Empate entre as duas primeiras equipes.'
              : 'Nenhuma palavra reconhecida. A equipe deve ser escolhida manualmente.'}
          </p>
        )}
        <div className="termos">
          <h3>Palavras reconhecidas</h3>
          {termos.length ? termos.map((t) => <span key={t}>{t}</span>) : 'Nenhuma'}
        </div>
      </div>
    </section>
  )
}

function Triagem() {
  const [texto, setTexto] = useState(exemplos[1][1])
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [equipe, setEquipe] = useState<Equipe | ''>('')
  const [estado, setEstado] = useState<'livre' | 'analisando' | 'salvando' | 'salvo'>('livre')
  const [erro, setErro] = useState('')
  const ocupado = estado === 'analisando' || estado === 'salvando'

  function editar(valor: string) {
    setTexto(valor)
    setResultado(null)
    setEquipe('')
    setEstado('livre')
    setErro('')
  }
  async function classificar(valor: string) {
    editar(valor)
    setEstado('analisando')
    try {
      const r = await api<Resultado>('triagem', { texto: valor })
      setResultado(r)
      setEquipe(r.destino === 'revisão humana' ? '' : r.destino)
    } catch {
      setErro('Não foi possível classificar. Confira a conexão com a API local.')
    } finally {
      setEstado('livre')
    }
  }
  useEffect(() => {
    void classificar(exemplos[1][1])
  }, [])

  async function salvar() {
    setEstado('salvando')
    setErro('')
    try {
      await api('feedback', { texto, equipe })
      setEstado('salvo')
    } catch {
      setErro('Falha ao salvar a revisão. Tente de novo.')
      setEstado('livre')
    }
  }

  return (
    <>
      <h1>Triagem de chamados</h1>
      <p className="sub">Analise uma mensagem e descubra qual equipe pode atender o cliente.</p>
      <div className="grade">
        <section className="cartao editor">
          <div className="titulo">
            <MessageSquareText />
            <h2>
              <label htmlFor="msg">Mensagem do cliente</label>
            </h2>
            <button
              className="limpar"
              disabled={ocupado || !texto}
              onClick={() => {
                editar('')
                document.getElementById('msg')?.focus()
              }}
            >
              Limpar
            </button>
          </div>
          <div className="campo">
            <textarea
              id="msg"
              placeholder="Digite ou cole um chamado fictício…"
              maxLength={500}
              value={texto}
              disabled={ocupado}
              onChange={(e) => editar(e.target.value)}
            />
            <small>{texto.length} / 500</small>
          </div>
          <h3>Testar um exemplo</h3>
          <div className="chips">
            {exemplos.map(([nome, frase]) => (
              <button
                key={nome}
                disabled={ocupado}
                aria-pressed={frase === texto}
                onClick={() => classificar(frase)}
              >
                {nome}
              </button>
            ))}
          </div>
          <button
            className="principal"
            disabled={ocupado || !texto.trim()}
            onClick={() => classificar(texto)}
          >
            {estado === 'analisando' ? 'Analisando…' : 'Classificar chamado'}
            <ArrowRight size={19} />
          </button>
        </section>
        <Sugestao resultado={resultado} />
      </div>
      {resultado && (
        <section className="cartao revisao">
          <UserRoundCheck size={25} />
          <div>
            <h2>Revisão da triagem</h2>
            <p>Confirme ou corrija a equipe. Só as categorias ficam salvas.</p>
          </div>
          <select
            aria-label="Equipe correta"
            value={equipe}
            disabled={ocupado || estado === 'salvo'}
            onChange={(e) => setEquipe(e.target.value as Equipe)}
          >
            <option value="" disabled>
              Escolher equipe
            </option>
            {equipes.map((e) => (
              <option key={e} value={e}>
                {nomes[e]}
              </option>
            ))}
          </select>
          <button
            className="salvar"
            disabled={!equipe || ocupado || estado === 'salvo'}
            onClick={salvar}
          >
            <Check size={17} />
            {estado === 'salvo' ? 'Revisão salva' : 'Salvar revisão'}
          </button>
        </section>
      )}
      {erro && <p role="alert">{erro}</p>}
    </>
  )
}

function Desempenho() {
  const [filtro, setFiltro] = useState(true)
  const [dados, setDados] = useState<Avaliacao>()
  const [resumo, setResumo] = useState<Resumo>()
  const [erro, setErro] = useState(false)
  useEffect(() => {
    let ativo = true
    setErro(false)
    setDados(undefined)
    Promise.all([api<Avaliacao>('avaliacao?filtro=' + Number(filtro)), api<Resumo>('feedback')])
      .then(([a, r]) => {
        if (ativo) {
          setDados(a)
          setResumo(r)
        }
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
      <p className="sub">Compare as previsões com as categorias esperadas em chamados fictícios.</p>
      <section className="cartao avaliacao">
        <label>
          <input type="checkbox" checked={filtro} onChange={(e) => setFiltro(e.target.checked)} />
          Remover palavras comuns
        </label>
        {erro ? (
          <p role="alert">Não foi possível consultar a API.</p>
        ) : dados && resumo ? (
          <>
            <div className="metricas">
              <div>
                Acurácia<strong>{porcentagem(dados.acertos / dados.casos.length)}</strong>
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
            <div className="tabela">
              <table>
                <thead>
                  <tr>
                    <th>Mensagem</th>
                    <th>Esperado</th>
                    <th>Previsão</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.casos.map((c, i) => (
                    <tr key={i}>
                      <td>{c.texto}</td>
                      <td>{nomes[c.categoria]}</td>
                      <td>
                        {c.categoria === c.previsto ? (
                          <CircleCheck size={16} color="#087c62" />
                        ) : (
                          <X size={16} color="#bf5017" />
                        )}
                        {nomes[c.previsto]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Revisões em {resumo.banco.toLowerCase() === 'memória' ? 'memória' : resumo.banco} ·{' '}
              {resumo.confirmadas} de {resumo.total} sugestões confirmadas. As revisões não alteram o
              treino.
            </p>
          </>
        ) : (
          <p>Carregando…</p>
        )}
      </section>
    </>
  )
}

function App() {
  const [avaliacao, setAvaliacao] = useState(false)
  return (
    <>
      <header>
        <div className="barra">
          <div className="marca">
            <span>
              <GitFork size={23} strokeWidth={2.6} />
            </span>
            Rota
          </div>
          <nav aria-label="Páginas">
            <button aria-pressed={!avaliacao} onClick={() => setAvaliacao(false)}>
              <Inbox />
              Triagem
            </button>
            <button aria-pressed={avaliacao} onClick={() => setAvaliacao(true)}>
              <ChartNoAxesColumn />
              Avaliação
            </button>
          </nav>
          <span className="local">
            <i />
            Modelo local
          </span>
        </div>
      </header>
      <main>
        <div hidden={avaliacao}>
          <Triagem />
        </div>
        {avaliacao && <Desempenho />}
        <footer>
          Naive Bayes multinomial <span>·</span> Dados fictícios para estudo
        </footer>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
