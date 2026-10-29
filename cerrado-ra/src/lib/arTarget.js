import { asset } from './assets'

export const AR_TARGET_URL = asset('targets/cartas.mind')

// Definido em vite.config.js a partir do inventário real de public/targets.
export const AR_TARGET_IN_BUILD = import.meta.env.VITE_AR_TARGET_PRESENT === 'true'

// Confirma que o alvo existe no servidor e não é a página HTML que muitas
// hospedagens estáticas devolvem para qualquer caminho desconhecido.
export async function verifyArTarget(signal) {
  if (!AR_TARGET_IN_BUILD) return 'missing'
  try {
    const response = await fetch(AR_TARGET_URL, { signal })
    if (!response.ok) return 'missing'
    const type = response.headers.get('content-type') || ''
    if (type.includes('text/html')) return 'missing'
    const buffer = await response.arrayBuffer()
    if (buffer.byteLength < 64) return 'missing'
    const head = new TextDecoder()
      .decode(new Uint8Array(buffer, 0, 64))
      .trimStart()
      .toLowerCase()
    if (head.startsWith('<!doctype') || head.startsWith('<html')) return 'missing'
    return 'available'
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    return 'missing'
  }
}
