import { useCallback, useMemo, useState } from 'react'
import { SPECIES } from '../lib/species'
import { readJSON, removeKey, writeJSON } from '../lib/storage'

// Progresso do safari: um único progresso por aparelho.
// { [id]: { sticker: boolean, stars: 0..3, best: número de acertos | null } }
const STORAGE_KEY = 'cerrado_ra_progress'
// Álbum da versão anterior (só a lista de figurinhas), migrado na primeira leitura.
const LEGACY_ALBUM_KEY = 'cerrado_ra_album_unlocked'
const KNOWN_IDS = new Set(SPECIES.map((animal) => animal.id))

export const QUIZ_LENGTH = 5
export const PASS_SCORE = 3

// 3 acertos = 1 estrela, 4 = 2, 5 = 3. Abaixo de 3, não libera a figurinha.
export function starsFor(correct) {
  if (correct >= QUIZ_LENGTH) return 3
  if (correct >= PASS_SCORE) return correct - PASS_SCORE + 1
  return 0
}

function sanitizeEntry(value) {
  if (!value || typeof value !== 'object') return null
  const stars = Number.isInteger(value.stars) ? Math.min(3, Math.max(0, value.stars)) : 0
  const best =
    Number.isInteger(value.best) && value.best >= 0 ? Math.min(QUIZ_LENGTH, value.best) : null
  return { sticker: value.sticker === true, stars, best }
}

function sanitize(value) {
  const next = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return next
  Object.entries(value).forEach(([id, entry]) => {
    if (!KNOWN_IDS.has(id)) return
    const clean = sanitizeEntry(entry)
    if (clean) next[id] = clean
  })
  return next
}

function loadProgress() {
  const stored = readJSON(STORAGE_KEY, null, (value) => sanitize(value))
  if (stored) return stored
  // Figurinhas da versão anterior continuam coladas, sem estrelas.
  const legacy = readJSON(LEGACY_ALBUM_KEY, [], (value) => (Array.isArray(value) ? value : []))
  const migrated = {}
  legacy.forEach((id) => {
    if (typeof id === 'string' && KNOWN_IDS.has(id)) {
      migrated[id] = { sticker: true, stars: 0, best: null }
    }
  })
  if (legacy.length) {
    writeJSON(STORAGE_KEY, migrated)
    removeKey(LEGACY_ALBUM_KEY)
  }
  return migrated
}

export function useProgress() {
  const [progress, setProgress] = useState(loadProgress)

  const save = useCallback((update) => {
    setProgress((previous) => {
      const next = update(previous)
      if (next !== previous) writeJSON(STORAGE_KEY, next)
      return next
    })
  }, [])

  // Figurinhas na ordem da trilha.
  const unlocked = useMemo(
    () => SPECIES.filter((animal) => progress[animal.id]?.sticker).map((animal) => animal.id),
    [progress]
  )

  const isUnlocked = useCallback((id) => progress[id]?.sticker === true, [progress])
  const starsOf = useCallback((id) => progress[id]?.stars ?? 0, [progress])
  const bestOf = useCallback((id) => progress[id]?.best ?? null, [progress])

  // Próximo animal recomendado na trilha: o primeiro sem figurinha.
  const nextId = useMemo(
    () => SPECIES.find((animal) => !progress[animal.id]?.sticker)?.id ?? null,
    [progress]
  )

  // Registra um desafio terminado. O resultado é calculado com o progresso
  // atual (antes de salvar), para a tela saber se a figurinha é nova.
  const recordQuiz = useCallback(
    (id, correct) => {
      if (!KNOWN_IDS.has(id)) return null
      const before = progress[id] || { sticker: false, stars: 0, best: null }
      const stars = starsFor(correct)
      const passed = correct >= PASS_SCORE
      const result = {
        correct,
        passed,
        stars,
        newSticker: passed && !before.sticker,
        improved: stars > before.stars,
      }
      save((previous) => {
        const current = previous[id] || { sticker: false, stars: 0, best: null }
        return {
          ...previous,
          [id]: {
            sticker: current.sticker || passed,
            stars: Math.max(current.stars, stars),
            best: Math.max(current.best ?? 0, correct),
          },
        }
      })
      return result
    },
    [progress, save]
  )

  const resetAlbum = useCallback(() => {
    removeKey(STORAGE_KEY)
    removeKey(LEGACY_ALBUM_KEY)
    setProgress({})
  }, [])

  return {
    progress,
    unlocked,
    isUnlocked,
    starsOf,
    bestOf,
    nextId,
    recordQuiz,
    resetAlbum,
  }
}
