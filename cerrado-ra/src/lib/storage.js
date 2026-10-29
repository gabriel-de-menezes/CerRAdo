// Acesso tolerante ao localStorage: funciona em memória quando o navegador
// bloqueia o armazenamento (modo privado, cookies desativados, cota cheia).

// `memory` guarda sempre o valor mais recente (ausência = chave removida).
// `unsynced` marca chaves cuja gravação/remoção no localStorage falhou: nelas
// o valor em memória prevalece sobre o que ficou no armazenamento.
const memory = new Map()
const unsynced = new Set()

function getStore() {
  try {
    const store = window.localStorage
    const probe = '__cerrado_probe__'
    store.setItem(probe, probe)
    store.removeItem(probe)
    return store
  } catch {
    return null
  }
}

const store = typeof window === 'undefined' ? null : getStore()

export const storageIsPersistent = store !== null

export function readJSON(key, fallback, validate) {
  let raw = memory.has(key) ? memory.get(key) : null
  if (store && !unsynced.has(key)) {
    try {
      raw = store.getItem(key)
    } catch {
      // mantém o valor em memória
    }
  }
  if (raw == null) return fallback
  try {
    const parsed = JSON.parse(raw)
    return validate ? validate(parsed, fallback) : parsed
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  const raw = JSON.stringify(value)
  memory.set(key, raw)
  if (!store) return
  try {
    store.setItem(key, raw)
    unsynced.delete(key)
  } catch {
    // segue apenas em memória; leituras passam a usar este valor
    unsynced.add(key)
  }
}

export function removeKey(key) {
  memory.delete(key)
  if (!store) return
  try {
    store.removeItem(key)
    unsynced.delete(key)
  } catch {
    // a ausência em memória funciona como marcação de remoção
    unsynced.add(key)
  }
}
