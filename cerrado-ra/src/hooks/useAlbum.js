import { useState } from 'react'

const STORAGE_KEY = 'cerrado_ra_album_unlocked'

export function useAlbum() {
  const [unlockedAnimals, setUnlockedAnimals] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      console.warn('Falha ao ler localStorage (cookies bloqueados ou modo anônimo):', e)
      return []
    }
  })

  const unlockAnimal = (animalId) => {
    setUnlockedAnimals((prev) => {
      if (prev.includes(animalId)) return prev
      const updated = [...prev, animalId]
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      } catch (e) {
        console.warn('Falha ao salvar no localStorage:', e)
      }
      return updated
    })
  }

  const isUnlocked = (animalId) => unlockedAnimals.includes(animalId)

  const resetAlbum = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (e) {
      console.warn('Falha ao limpar localStorage:', e)
    }
    setUnlockedAnimals([])
  }

  return {
    unlockedAnimals,
    unlockAnimal,
    isUnlocked,
    resetAlbum,
  }
}
