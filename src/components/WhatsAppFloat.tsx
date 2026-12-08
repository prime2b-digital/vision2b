import { useEffect, useState } from 'react'
import { WHATSAPP_URL } from '../lib/contact'
import { pushEvent } from '../lib/tracking'

export const WHATSAPP_PATH =
  'M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z'

/**
 * Floating WhatsApp button (bottom-right). Appears 3s after the site is
 * visible (after the intro video on desktop), with a short tooltip.
 */
export function WhatsAppFloat() {
  const [visible, setVisible] = useState(false)
  const [tooltip, setTooltip] = useState(false)

  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>
    let t2: ReturnType<typeof setTimeout>
    let t3: ReturnType<typeof setTimeout>
    let alive = true
    ;(window.__introDone ?? Promise.resolve()).then(() => {
      if (!alive) return
      t1 = setTimeout(() => setVisible(true), 3000)
      t2 = setTimeout(() => setTooltip(true), 4200)
      t3 = setTimeout(() => setTooltip(false), 10000)
    })
    return () => {
      alive = false
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [])

  return (
    <div
      className={`fixed right-5 bottom-5 z-[999] flex items-center gap-3 transition-all duration-500 max-md:right-4 max-md:bottom-4 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <span
        aria-hidden
        className={`rounded-xl bg-white px-4 py-2 font-dm text-[14px] text-[#1F1F1F] shadow-[0_4px_16px_rgba(0,0,0,0.25)] transition-opacity duration-300 max-md:hidden ${
          tooltip ? 'opacity-100' : 'opacity-0'
        }`}
      >
        Fale conosco no WhatsApp
      </span>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Fale conosco no WhatsApp"
        onClick={() => pushEvent('whatsapp_click', { location: 'floating_button' })}
        onMouseEnter={() => setTooltip(true)}
        onMouseLeave={() => setTooltip(false)}
        className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-transform duration-300 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366] max-md:h-[54px] max-md:w-[54px]"
      >
        <svg viewBox="0 0 448 512" className="h-8 w-8 fill-current max-md:h-7 max-md:w-7" aria-hidden>
          <path d={WHATSAPP_PATH} />
        </svg>
      </a>
    </div>
  )
}
