import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChartNoAxesColumn, Inbox } from 'lucide-react'
import { Triagem } from './Triagem.tsx'
import { Avaliacao } from './Avaliacao.tsx'
import '@fontsource-variable/manrope/index.css'
import './estilo.css'

function App() {
  const [avaliando, setAvaliando] = useState(false)

  return (
    <>
      <header>
        <div className="marca">
          <img src="/rota.svg" width="36" height="36" alt="" />
          Rota
        </div>
        <nav aria-label="Páginas">
          <button aria-pressed={!avaliando} onClick={() => setAvaliando(false)}>
            <Inbox />
            Triagem
          </button>
          <button aria-pressed={avaliando} onClick={() => setAvaliando(true)}>
            <ChartNoAxesColumn />
            Avaliação
          </button>
        </nav>
        <span className="local">Modelo local</span>
      </header>
      <main>
        <div hidden={avaliando}>
          <Triagem />
        </div>
        {avaliando && <Avaliacao />}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
