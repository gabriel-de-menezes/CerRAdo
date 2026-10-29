import { useCallback, useEffect, useState } from 'react'
import { readJSON, writeJSON } from '../lib/storage'

const STORAGE_KEY = 'cerrado_ra_preferences'

export const FONT_SIZES = [
  { value: 'normal', label: 'Padrão' },
  { value: 'large', label: 'Grande' },
  { value: 'larger', label: 'Maior' },
]

const DEFAULTS = { fontSize: 'normal', autoRotate: true }

function sanitize(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULTS }
  return {
    fontSize: FONT_SIZES.some((size) => size.value === value.fontSize)
      ? value.fontSize
      : DEFAULTS.fontSize,
    autoRotate: typeof value.autoRotate === 'boolean' ? value.autoRotate : DEFAULTS.autoRotate,
  }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(() => readJSON(STORAGE_KEY, DEFAULTS, sanitize))

  // O tamanho da fonte age na raiz do documento: como todo o CSS usa rem,
  // a mudança vale para todas as telas.
  useEffect(() => {
    document.documentElement.dataset.fontSize = preferences.fontSize
  }, [preferences.fontSize])

  const updatePreference = useCallback((key, value) => {
    setPreferences((previous) => {
      const next = sanitize({ ...previous, [key]: value })
      writeJSON(STORAGE_KEY, next)
      return next
    })
  }, [])

  return { preferences, updatePreference }
}
