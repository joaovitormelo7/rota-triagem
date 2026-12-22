import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  CreditCard,
  KeyRound,
  LockKeyhole,
  MessageSquareText,
  Package,
  Shuffle,
} from 'lucide-react'
import type { Equipe, Resultado } from '../tipos.ts'
import { classificar, revisar } from './api.ts'
import { Sugestao } from './Sugestao.tsx'

const exemplos = [
  { nome: 'Acesso', icone: KeyRound, texto: 'Não consigo recuperar a senha da minha conta.' },
  {
    nome: 'Pagamento',
    icone: CreditCard,
    texto: 'Fiz uma compra ontem e recebi uma cobrança duplicada no cartão.',
  },
  {
    nome: 'Entrega',
    icone: Package,
    texto: 'Meu pedido ainda não chegou. Como posso rastrear o pacote?',
  },
  { nome: 'Ambíguo', icone: Shuffle, texto: 'Preciso alterar o endereço.' },
]
const inicial = exemplos[1].texto

export function Triagem() {
  const campo = useRef<HTMLTextAreaElement>(null)
  const [texto, setTexto] = useState(inicial)
  const [resultado, setResultado] = useState<Resultado>()
  const [salva, setSalva] = useState<Equipe>()
  const [atividade, setAtividade] = useState<'analisando' | 'salvando' | null>(null)
  const [erro, setErro] = useState('')
  const ocupado = atividade !== null

  function editar(mensagem: string) {
    setTexto(mensagem)
    setResultado(undefined)
    setSalva(undefined)
    setErro('')
  }

  async function analisar(mensagem: string) {
    editar(mensagem)
    setAtividade('analisando')
    try {
      setResultado(await classificar(mensagem))
    } catch {
      setErro('Não consegui analisar o chamado. Confira a conexão e tente de novo.')
    } finally {
      setAtividade(null)
    }
  }

  useEffect(() => {
    void analisar(inicial)
  }, [])

  async function salvar(equipe: Equipe) {
    setAtividade('salvando')
    setErro('')
    try {
      await revisar(texto, equipe)
      setSalva(equipe)
    } catch {
      setErro('Não foi possível salvar a revisão. Tente novamente.')
    } finally {
      setAtividade(null)
    }
  }

  return (
    <>
      <h1>Triagem de chamados</h1>
      <p className="subtitulo">
        Escreva uma mensagem ou escolha um exemplo para encontrar a equipe certa.
      </p>
      <div className="painel triagem">
        <section className="editor">
          <div className="titulo">
            <label htmlFor="mensagem">
              <MessageSquareText size={19} />
              Mensagem do cliente
            </label>
            <button
              className="limpar"
              disabled={ocupado || !texto}
              onClick={() => {
                editar('')
                campo.current?.focus()
              }}
            >
              Limpar
            </button>
          </div>
          <div className="campo">
            <textarea
              ref={campo}
              id="mensagem"
              value={texto}
              disabled={ocupado}
              placeholder="Digite ou cole uma mensagem…"
              maxLength={500}
              onChange={(e) => editar(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && texto.trim()) {
                  e.preventDefault()
                  void analisar(texto)
                }
              }}
            />
            <small>{texto.length} / 500</small>
          </div>
          <h2>Exemplos</h2>
          <div className="exemplos">
            {exemplos.map(({ nome, icone: Icone, texto: mensagem }) => (
              <button
                key={nome}
                disabled={ocupado}
                aria-pressed={texto === mensagem}
                onClick={() => analisar(mensagem)}
              >
                <Icone size={15} />
                {nome}
              </button>
            ))}
          </div>
          <button
            className="principal"
            disabled={ocupado || !texto.trim()}
            onClick={() => analisar(texto)}
          >
            {atividade === 'analisando' ? 'Analisando…' : 'Classificar chamado'}
            <ArrowRight size={18} />
          </button>
        </section>
        <aside aria-label="Resultado" aria-live="polite">
          {resultado ? (
            <Sugestao resultado={resultado} salva={salva} salvar={salvar} salvando={ocupado} />
          ) : (
            <div className="vazio">
              <MessageSquareText size={32} />
              {atividade ? 'Analisando…' : 'A sugestão de equipe aparecerá aqui.'}
            </div>
          )}
        </aside>
      </div>
      {erro && <p role="alert">{erro}</p>}
      <footer>
        <LockKeyhole size={14} />A análise é local. O texto da mensagem não é salvo.
      </footer>
    </>
  )
}
