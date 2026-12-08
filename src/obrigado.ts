import './styles/global.css'
import { cssUrl } from './lib/media'
import { initTracking, pushEvent } from './lib/tracking'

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
