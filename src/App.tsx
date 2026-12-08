import { useLayoutEffect, useRef } from 'react'
import { LeadModalProvider } from './components/LeadModal'
import { WhatsAppFloat } from './components/WhatsAppFloat'
import { initAnimations } from './lib/animations'
import { Header, Hero, Encontro, DoisDias, Impacto, Publico } from './sections/Top'
import { ConferenciaFeira, FeiraNegocios, Patrocinio, Categorias, Conteudo, Jornada } from './sections/Middle'
import { Ativacoes, Formatos, Local, Mapa, Faq, Finale, Footer } from './sections/Bottom'

declare global {
  interface Window {
    __introDone?: Promise<void>
  }
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    let cleanup: (() => void) | undefined
    let alive = true
    // Animations start only after the intro video overlay is gone (desktop);
    // on mobile/tablet the promise is already resolved.
    ;(window.__introDone ?? Promise.resolve()).then(() => {
      if (alive) cleanup = initAnimations(root)
    })
    return () => {
      alive = false
      cleanup?.()
    }
  }, [])

  return (
    <LeadModalProvider>
      <div ref={rootRef} className="overflow-x-clip">
        <Header />
        <main>
          <Hero />
          <Encontro />
          <DoisDias />
          <Impacto />
          <Publico />
          <ConferenciaFeira />
          <FeiraNegocios />
          <Patrocinio />
          <Categorias />
          <Conteudo />
          <Jornada />
          <Ativacoes />
          <Formatos />
          <Local />
          <Mapa />
          <Faq />
          <Finale />
        </main>
        <Footer />
        <WhatsAppFloat />
      </div>
    </LeadModalProvider>
  )
}
