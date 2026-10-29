import { useState, useRef, useEffect, useCallback } from 'react'

export function useAudio() {
  const [musicVolume, setMusicVolume] = useState(0.5)
  const [sfxVolume, setSfxVolume] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)

  const bgmRef = useRef(null)
  const narrationRef = useRef(null)

  const playBGM = useCallback((src) => {
    if (!bgmRef.current) {
      bgmRef.current = new Audio(src)
      bgmRef.current.loop = true
    } else {
      bgmRef.current.src = src
    }
    bgmRef.current.volume = isMuted ? 0 : musicVolume
    bgmRef.current.play().catch((err) => {
      console.warn('Autoplay bloqueado pelo navegador, aguardando interação:', err)
    })
  }, [isMuted, musicVolume])

  const stopBGM = useCallback(() => {
    if (bgmRef.current) {
      bgmRef.current.pause()
      bgmRef.current.currentTime = 0
    }
  }, [])

  const playSFX = useCallback((src) => {
    if (isMuted) return
    const sfx = new Audio(src)
    sfx.volume = sfxVolume
    sfx.play().catch((err) => console.warn('Erro ao tocar SFX:', err))
  }, [isMuted, sfxVolume])

  const playNarration = useCallback((src) => {
    if (narrationRef.current) {
      narrationRef.current.pause()
    }
    narrationRef.current = new Audio(src)
    narrationRef.current.volume = isMuted ? 0 : 1.0
    narrationRef.current.play().catch((err) => {
      console.warn('Erro ao tocar narração:', err)
    })
  }, [isMuted])

  const stopNarration = useCallback(() => {
    if (narrationRef.current) {
      narrationRef.current.pause()
      narrationRef.current.currentTime = 0
    }
  }, [])

  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = isMuted ? 0 : musicVolume
    }
  }, [musicVolume, isMuted])

  return {
    musicVolume,
    setMusicVolume,
    sfxVolume,
    setSfxVolume,
    isMuted,
    setIsMuted,
    playBGM,
    stopBGM,
    playSFX,
    playNarration,
    stopNarration,
  }
}

