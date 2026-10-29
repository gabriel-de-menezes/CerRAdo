import { useCallback, useState } from 'react'
import animalsData from '../data/animals.json'
import { readJSON, removeKey, writeJSON } from '../lib/storage'

const STORAGE_KEY = 'cerrado_ra_album_unlocked'
const KNOWN_IDS = new Set(animalsData.map((animal) => animal.id))

function sanitize(value) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((id) => typeof id === 'string' && KNOWN_IDS.has(id)))]
}

export function useAlbum() {
  const [unlocked, setUnlocked] = useState(() => readJSON(STORAGE_KEY, [], sanitize))

  const unlockAnimal = useCallback((animalId) => {
    if (!KNOWN_IDS.has(animalId)) return
    setUnlocked((previous) => {
      if (previous.includes(animalId)) return previous
      const next = [...previous, animalId]
      writeJSON(STORAGE_KEY, next)
      return next
    })
  }, [])

  const isUnlocked = useCallback((animalId) => unlocked.includes(animalId), [unlocked])

  const resetAlbum = useCallback(() => {
    removeKey(STORAGE_KEY)
    setUnlocked([])
  }, [])

  return { unlocked, unlockAnimal, isUnlocked, resetAlbum }
}
