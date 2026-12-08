import { SvgIcon } from './primitives'
import { useLeadModal } from './LeadModal'

const ICON_STD = 'icons/up-arrows.svg'
const ICON_BRIGHT = 'icons/up-arrows_5054226-1.svg'
export const CTA_LABEL = 'GARANTIR MINHA VAGA AGORA'

/**
 * "GARANTIR MINHA VAGA AGORA" — every CTA on the page opens the lead popup.
 * `bright` = light gradient variant with dark text.
 */
export function CtaButton({
  location,
  bright = false,
  className = '',
  ...rest
}: {
  location: string
  bright?: boolean
  className?: string
  [k: `data-${string}`]: string | undefined
}) {
  const openLead = useLeadModal()
  return (
    <div className={`flex ${className}`} {...rest}>
      <button
        type="button"
        className={`btn ${bright ? 'btn-bright' : ''}`}
        onClick={() => openLead(location)}
        aria-haspopup="dialog"
      >
        <span className="btn-glow" aria-hidden />
        <span>{CTA_LABEL}</span>
        <span className="btn-icon" style={{ fill: bright ? '#290A00' : '#FFFFFF' }}>
          <SvgIcon src={bright ? ICON_BRIGHT : ICON_STD} size="1em" />
        </span>
      </button>
    </div>
  )
}
