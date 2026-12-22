import { useState } from 'react'
import { Check, CircleCheck, Pencil, X } from 'lucide-react'
import { equipes, type Equipe, type Resultado } from '../tipos.ts'
import { nomes, percentual } from './api.ts'

type RevisaoProps = {
  salva?: Equipe
  salvando: boolean
  salvar: (equipe: Equipe) => void
}

export function Sugestao({ resultado, ...revisao }: { resultado: Resultado } & RevisaoProps) {
  const { destino, ranking, termos } = resultado
  const manual = destino === 'revisão humana'
  const imagem = manual ? 'revisao' : destino

  return (
    <>
      <div className="destaque">
        <div>
          <small>{manual ? 'Escolha a equipe' : 'Equipe sugerida'}</small>
          <h2>{nomes[destino]}</h2>
        </div>
        <img src={'/' + imagem + '.svg'} alt="" />
      </div>
      <div className="pesos" aria-label="Peso por equipe">
        {ranking.map(({ equipe, peso }) => (
          <div key={equipe} className="linha">
            {nomes[equipe]}
            <span className="trilho">
              <span className={equipe} style={{ width: peso * 100 + '%' }} />
            </span>
            <strong>{percentual(peso)}</strong>
          </div>
        ))}
        {manual && (
          <p>
            {termos.length
              ? 'Duas equipes ficaram empatadas.'
              : 'O modelo não reconheceu nenhuma palavra desta mensagem.'}
          </p>
        )}
      </div>
      {termos.length > 0 && (
        <div className="termos">
          <h3>Palavras reconhecidas</h3>
          {termos.map((termo) => (
            <span key={termo}>{termo}</span>
          ))}
        </div>
      )}
      <div className="revisao">
        <Revisao destino={destino} {...revisao} />
      </div>
    </>
  )
}

function Revisao({
  destino,
  salva,
  salvando,
  salvar,
}: RevisaoProps & { destino: Resultado['destino'] }) {
  const [corrigindo, setCorrigindo] = useState(false)
  const [equipe, setEquipe] = useState<Equipe | ''>('')
  const manual = destino === 'revisão humana'

  if (salva)
    return (
      <strong>
        <CircleCheck size={17} />
        Revisão salva · {nomes[salva]}
      </strong>
    )
  if (manual || corrigindo)
    return (
      <>
        <select
          aria-label="Equipe correta"
          value={equipe}
          disabled={salvando}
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
        <button disabled={!equipe || salvando} onClick={() => equipe && salvar(equipe)}>
          <Check size={16} />
          Salvar
        </button>
        {!manual && (
          <button
            aria-label="Cancelar correção"
            disabled={salvando}
            onClick={() => setCorrigindo(false)}
          >
            <X size={16} />
          </button>
        )}
      </>
    )
  return (
    <>
      <span>Equipe correta?</span>
      <button disabled={salvando} onClick={() => salvar(destino)}>
        <Check size={16} />
        Sim
      </button>
      <button disabled={salvando} onClick={() => setCorrigindo(true)}>
        <Pencil size={14} />
        Corrigir
      </button>
    </>
  )
}
