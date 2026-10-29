import { useCallback, useEffect, useRef, useState } from 'react'

export const speechSupported =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance === 'function'

// Leitura em voz alta com a voz do próprio navegador. Só começa por ação
// explícita e é cancelada quando o componente sai da tela.
export function useSpeech() {
  const [status, setStatus] = useState('idle') // idle | speaking | error
  const utteranceRef = useRef(null)

  const stop = useCallback(() => {
    if (!speechSupported) return
    utteranceRef.current = null
    window.speechSynthesis.cancel()
    setStatus('idle')
  }, [])

  const speak = useCallback((text) => {
    if (!speechSupported) return
    window.speechSynthesis.cancel()
    const utterance = new window.SpeechSynthesisUtterance(text)
    utterance.lang = 'pt-BR'
    utterance.rate = 0.95
    utterance.onend = () => {
      if (utteranceRef.current === utterance) setStatus('idle')
    }
    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return
      setStatus(event.error === 'canceled' || event.error === 'interrupted' ? 'idle' : 'error')
    }
    utteranceRef.current = utterance
    setStatus('speaking')
    window.speechSynthesis.speak(utterance)
  }, [])

  useEffect(
    () => () => {
      if (speechSupported) {
        utteranceRef.current = null
        window.speechSynthesis.cancel()
      }
    },
    []
  )

  return { supported: speechSupported, status, speak, stop }
}
