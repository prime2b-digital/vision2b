import './styles/global.css'
import { cssUrl } from './lib/media'
import { initTracking, pushEvent, readLead } from './lib/tracking'
import { WHATSAPP_NUMBER } from './lib/contact'

initTracking()

// Backgrounds of container #4f70d0e3 (vision.webp + lock-glow overlay)
const style = document.createElement('style')
style.textContent = `
  .thanks-bg {
    background-image: ${cssUrl('images/vision.webp')};
    background-position: calc(100% + 160px) calc(100% + 160px);
    background-size: 480px auto;
  }
  .thanks-overlay {
    background-image: ${cssUrl('images/lock-glow.webp')};
    background-position: -400px 50%;
    background-size: 800px auto;
  }
  @media (max-width: 1024px) {
    .thanks-bg { background-position: 0 0; }
    .thanks-overlay { background-position: 0% 0%; }
  }
  @media (max-width: 767px) {
    .thanks-bg { background-position: calc(100% + 80px) calc(100% + 80px); background-size: 240px auto; }
    .thanks-overlay { background-position: 50% -5%; background-size: 200px auto; }
  }
`
document.head.appendChild(style)

document.getElementById('whatsapp-cta')?.addEventListener('click', () => {
  pushEvent('whatsapp_click', { location: 'obrigado' })
})
document.getElementById('whatsapp-float')?.addEventListener('click', () => {
  pushEvent('whatsapp_click', { location: 'floating_button' })
})

// "Fale com um vendedor": pre-fill the WhatsApp message with the data the
// visitor just sent in the form (kept in sessionStorage by LeadModal).
const lead = readLead()
const cta = document.getElementById('whatsapp-cta') as HTMLAnchorElement | null
if (lead && cta) {
  const lines = [
    '[Vision2B] Olá, acabei de me cadastrar e gostaria de garantir meu ingresso para o Vision 2B 2027 (São José do Rio Preto/SP).',
    '',
    `Nome: ${lead.name}`,
    `E-mail: ${lead.email}`,
    `WhatsApp: ${lead.whatsapp}`,
  ]
  cta.href = `https://api.whatsapp.com/send/?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(lines.join('\n'))}&type=phone_number&app_absent=0`
}
