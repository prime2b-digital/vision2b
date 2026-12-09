import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { getAttribution, pushEvent, storeLead, UTM_KEYS } from '../lib/tracking'

/* ------------------------------------------------------------------ */
/* Context: any CTA can open the lead popup                           */
/* ------------------------------------------------------------------ */
const LeadModalCtx = createContext<(source?: string) => void>(() => {})
export const useLeadModal = () => useContext(LeadModalCtx)

export function LeadModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [source, setSource] = useState<string>()
  const openModal = useCallback((src?: string) => {
    setSource(src)
    setOpen(true)
    pushEvent('lead_popup_open', { cta_location: src })
  }, [])
  return (
    <LeadModalCtx.Provider value={openModal}>
      {children}
      {open && <LeadModal source={source} onClose={() => setOpen(false)} />}
    </LeadModalCtx.Provider>
  )
}

/* ------------------------------------------------------------------ */
/* Phone mask: (00) 00000-0000                                         */
/* ------------------------------------------------------------------ */
function maskPhone(value: string) {
  const d = value.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

const THANK_YOU_URL = '/obrigado/'

function LeadModal({ source, onClose }: { source?: string; onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const openedAt = useRef(Date.now())
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')

  const close = useCallback(() => {
    gsap.to(dialogRef.current, { autoAlpha: 0, y: 16, duration: 0.2 })
    gsap.to(overlayRef.current, { autoAlpha: 0, duration: 0.25, onComplete: onClose })
  }, [onClose])

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    gsap.fromTo(overlayRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 })
    gsap.fromTo(dialogRef.current, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' })
    firstFieldRef.current?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>('button, input:not([type="hidden"]):not([tabindex="-1"])')
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
      previouslyFocused?.focus?.()
    }
  }, [close])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>
    setStatus('sending')
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          ...getAttribution(),
          page_url: window.location.href,
          referrer: document.referrer,
          cta_location: source,
          elapsed_ms: Date.now() - openedAt.current,
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      storeLead({ name: data.name ?? '', email: data.email ?? '', whatsapp: data.whatsapp ?? '' })
      pushEvent('generate_lead', { form_name: 'Cadastro Vision2B', cta_location: source })
      // Redirect once GTM has processed cadastro_lead (eventCallback), or after 1s at most
      let redirected = false
      const goToThankYou = () => {
        if (redirected) return
        redirected = true
        window.location.assign(THANK_YOU_URL)
      }
      pushEvent('cadastro_lead', { eventCallback: goToThankYou, eventTimeout: 1000 })
      setTimeout(goToThankYou, 1200)
    } catch {
      setStatus('error')
    }
  }

  const attribution = getAttribution()
  const fieldClass =
    'w-full rounded-lg border-0 bg-[#FFF9F626] px-[14px] py-[5px] min-h-[40px] text-[15px] text-[#FFF9F6CC] placeholder:text-[#FFF9F680] outline-none focus:ring-2 focus:ring-accent/60'
  const labelClass = 'mb-0 block text-[#DFD5D3]'

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[2147483000] flex items-center justify-center bg-[#000000CC] p-4"
      onMouseDown={(e) => e.target === overlayRef.current && close()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-modal-title"
        className="glass relative w-full max-w-[640px] rounded-2xl border border-[#FFF8F526] bg-[#070707BF]"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Fechar"
          className="absolute top-5 right-5 h-5 w-5 cursor-pointer text-primary opacity-80 transition hover:opacity-100"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 3l14 14M17 3L3 17" />
          </svg>
        </button>

        <div className="flex flex-col items-center justify-center p-16">
          <h2
            id="lead-modal-title"
            className="heading gradient-text w-[360px] max-w-full text-center text-[31px] leading-[1.3]"
          >
            Cadastre-se e garanta já a sua vaga no Vision2B
          </h2>

          <form onSubmit={onSubmit} className="mt-2 flex w-full flex-col gap-4" noValidate={false}>
            <div>
              <label htmlFor="lead-name" className={labelClass}>
                Nome
              </label>
              <input
                ref={firstFieldRef}
                id="lead-name"
                name="name"
                type="text"
                placeholder="Nome"
                required
                autoComplete="name"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="lead-email" className={labelClass}>
                Email
              </label>
              <input
                id="lead-email"
                name="email"
                type="email"
                placeholder="Email"
                required
                autoComplete="email"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="lead-whatsapp" className={labelClass}>
                WhatsApp
              </label>
              <input
                id="lead-whatsapp"
                name="whatsapp"
                type="tel"
                inputMode="numeric"
                placeholder="(00) 00000-0000"
                required
                pattern="\(\d{2}\) \d{4,5}-\d{4}"
                title="Informe um WhatsApp válido com DDD"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(maskPhone(e.target.value))}
                className={fieldClass}
              />
            </div>

            {UTM_KEYS.map((k) => (
              <input key={k} type="hidden" name={k} value={attribution[k] ?? ''} />
            ))}
            {/* Honeypot — bots fill it, people never see it */}
            <input
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />

            <button
              type="submit"
              disabled={status === 'sending'}
              className="mt-0 w-full cursor-pointer rounded-[48px] bg-accent px-8 py-4 font-display text-[16px] leading-[1.5] font-bold tracking-[0.7px] text-white uppercase italic transition-colors hover:bg-[#CC1800] disabled:cursor-wait disabled:opacity-70"
            >
              {status === 'sending' ? 'Enviando…' : 'Fazer Cadastro'}
            </button>

            {status === 'error' && (
              <p role="alert" className="text-center text-sm text-[#ff8f66]">
                Não foi possível enviar seu cadastro. Verifique sua conexão e tente novamente.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
