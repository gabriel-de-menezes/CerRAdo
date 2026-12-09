import { useCallback, useEffect, useState } from 'react'
import { readJSON, writeJSON } from '../lib/storage'

const STORAGE_KEY = 'cerrado_ra_preferences'

export const FONT_SIZES = [
  { value: 'normal', label: 'Padrão' },
  { value: 'large', label: 'Grande' },
  { value: 'larger', label: 'Maior' },
  { value: 'largest', label: 'Dobro' },
]

// Tema: "auto" segue o modo claro/escuro do aparelho.
export const THEMES = [
  { value: 'day', label: 'Dia' },
  { value: 'night', label: 'Noite' },
  { value: 'auto', label: 'Automático' },
]

const DARK_QUERY = '(prefers-color-scheme: dark)'

function systemPrefersDark() {
  return window.matchMedia?.(DARK_QUERY).matches ?? false
}

const DEFAULTS = {
  fontSize: 'normal',
  theme: 'day', // padrão claro; "Automático" fica como opção em Preferências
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
  if (THEMES.some((theme) => theme.value === value.theme)) next.theme = value.theme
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

  // Tema na raiz: data-theme="day" | "night". No automático, acompanha o
  // aparelho também quando ele muda com a página aberta.
  const [systemDark, setSystemDark] = useState(systemPrefersDark)
  useEffect(() => {
    const query = window.matchMedia?.(DARK_QUERY)
    if (!query) return undefined
    const onChange = (event) => setSystemDark(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme =
    preferences.theme === 'auto' ? (systemDark ? 'night' : 'day') : preferences.theme

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    // A barra do navegador no celular acompanha o fundo da página.
    const meta = document.querySelector('meta[name="theme-color"]')
    const paper = getComputedStyle(root).getPropertyValue('--paper').trim()
    if (meta && paper) meta.setAttribute('content', paper)
  }, [resolvedTheme, preferences.highContrast])

  const updatePreference = useCallback((key, value) => {
    setPreferences((previous) => {
      const next = sanitize({ ...previous, [key]: value })
      writeJSON(STORAGE_KEY, next)
      return next
    })
  }, [])

  return { preferences, updatePreference, resolvedTheme }
}
