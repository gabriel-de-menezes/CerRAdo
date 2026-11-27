import { asset } from './assets'

// Disponibilidade de recursos por espécie, separada da espécie em si: todas as
// espécies são navegáveis; modelo 3D, som e carta só existem quando o arquivo está em
// public/ (inventário gerado em vite.config.js). Nada fora do inventário é
// pedido ao servidor.
const INVENTORY = new Set(parseInventory(import.meta.env.VITE_PUBLIC_INVENTORY))

function parseInventory(raw) {
  try {
    const list = JSON.parse(raw || '[]')
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

function present(path) {
  return Boolean(path) && INVENTORY.has(String(path).replace(/^\/+/, ''))
}

export function modelUrl(animal) {
  return present(animal?.modelo) ? asset(animal.modelo) : null
}

export function soundUrl(animal) {
  return present(animal?.audio?.som) ? asset(animal.audio.som) : null
}

// Arte da carta (PNG). null enquanto a carta da espécie não existir em public/cards.
export function cardUrl(animal) {
  return present(animal?.carta) ? asset(animal.carta) : null
}
