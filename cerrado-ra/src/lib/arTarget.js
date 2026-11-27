import { asset } from './assets'

export const AR_TARGET_URL = asset('targets/cartas.mind')

// Definido em vite.config.js a partir do inventário real de public/targets.
export const AR_TARGET_IN_BUILD = import.meta.env.VITE_AR_TARGET_PRESENT === 'true'

// Índices compilados no cartas.mind atual (veja public/targets/README.md):
// 0 lobo-guará, 1 tamanduá-bandeira, 2 seriema, 3 onça-pintada, 4 sucuri,
// 5 capivara, 6 ema, 7 anta, 8 carcará, 9 tatu-canastra,
// iguais ao targetIndex de cada espécie em animals.json.
export const COMPILED_TARGET_INDEXES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

// Um .mind do MindAR 1.2.5 é msgpack de { v: 2, dataList: [...] }: começa com
// um mapa de 2 chaves (0x82), a chave "v" (0xa1 0x76) e o inteiro 2.
// Páginas HTML devolvidas por hospedagens estáticas no lugar do arquivo
// também são recusadas aqui.
export function inspectTargetBuffer(buffer, contentType = '') {
  if (contentType.includes('text/html')) return 'missing'
  if (!buffer || buffer.byteLength < 64) return 'missing'
  const bytes = new Uint8Array(buffer, 0, 64)
  const head = new TextDecoder().decode(bytes).trimStart().toLowerCase()
  if (head.startsWith('<!doctype') || head.startsWith('<html')) return 'missing'
  if (bytes[0] !== 0x82 || bytes[1] !== 0xa1 || bytes[2] !== 0x76) return 'invalid'
  if (bytes[3] !== 0x02) return 'outdated'
  return 'available'
}

// Baixa o alvo e devolve { status, buffer }. status: available | missing | invalid | outdated
export async function loadArTarget(signal) {
  if (!AR_TARGET_IN_BUILD) return { status: 'missing', buffer: null }
  try {
    const response = await fetch(AR_TARGET_URL, { signal })
    if (!response.ok) return { status: 'missing', buffer: null }
    const buffer = await response.arrayBuffer()
    const status = inspectTargetBuffer(buffer, response.headers.get('content-type') || '')
    return { status, buffer: status === 'available' ? buffer : null }
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    return { status: 'missing', buffer: null }
  }
}

// Confirma que o alvo existe no servidor e é um .mind utilizável.
export async function verifyArTarget(signal) {
  const { status } = await loadArTarget(signal)
  return status === 'available' ? 'available' : 'missing'
}
