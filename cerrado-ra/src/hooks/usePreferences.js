import { useCallback, useEffect, useState } from 'react'
import { readJSON, writeJSON } from '../lib/storage'

const STORAGE_KEY = 'cerrado_ra_preferences'

export const FONT_SIZES = [
  { value: 'normal', label: 'Padrão' },
  { value: 'large', label: 'Grande' },
  { value: 'larger', label: 'Maior' },
  { value: 'largest', label: 'Dobro' },
]

const DEFAULTS = {
  fontSize: 'normal',
  highContrast: false,
  captions: false,
  muted: false,
  narrationVolume: 1,
  ambientOn: false,
  ambientVolume: 0.5,
  effectsOn: false,
  effectsVolume: 0.6,
  autoRotate: true,
}

const BOOLEANS = ['highContrast', 'captions', 'muted', 'ambientOn', 'effectsOn', 'autoRotate']
const VOLUMES = ['narrationVolume', 'ambientVolume', 'effectsVolume']

function sanitize(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULTS }
  const next = { ...DEFAULTS }
  if (FONT_SIZES.some((size) => size.value === value.fontSize)) next.fontSize = value.fontSize
  BOOLEANS.forEach((key) => {
    if (typeof value[key] === 'boolean') next[key] = value[key]
  })
  VOLUMES.forEach((key) => {
    const number = Number(value[key])
    if (Number.isFinite(number)) next[key] = Math.min(1, Math.max(0, number))
  })
  return next
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(() => readJSON(STORAGE_KEY, DEFAULTS, sanitize))

  // Tamanho e contraste agem na raiz do documento: como o CSS usa rem e
  // tokens, a mudança vale para todas as telas.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.fontSize = preferences.fontSize
    root.dataset.contrast = preferences.highContrast ? 'high' : 'normal'
  }, [preferences.fontSize, preferences.highContrast])

  const updatePreference = useCallback((key, value) => {
    setPreferences((previous) => {
      const next = sanitize({ ...previous, [key]: value })
      writeJSON(STORAGE_KEY, next)
      return next
    })
  }, [])

  return { preferences, updatePreference }
}
