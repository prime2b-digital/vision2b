/** Commercial WhatsApp (floating button and /obrigado/). */
export const WHATSAPP_NUMBER = '5517991948331'
/** Pre-filled message for the floating button. */
export const WHATSAPP_MESSAGE = 'Olá, vim do site do Vision 2B e gostaria de saber mais sobre o evento.'
export const WHATSAPP_URL = `https://api.whatsapp.com/send/?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(WHATSAPP_MESSAGE)}&type=phone_number&app_absent=0`
