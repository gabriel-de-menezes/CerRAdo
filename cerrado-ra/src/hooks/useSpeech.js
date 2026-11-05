import { useCallback, useEffect, useRef, useState } from 'react'

export const speechSupported =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance === 'function'

const IDLE = { status: 'idle', index: -1 }

// Leitura em voz alta com a voz sintetizada do próprio navegador. Só começa
// por ação explícita, lê trecho a trecho (o trecho atual alimenta as
// legendas) e é cancelada ao sair da tela ou esconder a página.
export function useSpeech({ volume = 1, muted = false } = {}) {
  const [state, setState] = useState(IDLE) // status: idle | speaking | error
  const runRef = useRef(0)

  const stop = useCallback(() => {
    if (!speechSupported) return
    runRef.current += 1
    window.speechSynthesis.cancel()
    setState(IDLE)
  }, [])

  const speak = useCallback(
    (segments) => {
      if (!speechSupported || muted) return
      window.speechSynthesis.cancel()
      runRef.current += 1
      const run = runRef.current
      const list = segments.filter(Boolean)
      list.forEach((text, index) => {
        const utterance = new window.SpeechSynthesisUtterance(text)
        utterance.lang = 'pt-BR'
        utterance.rate = 0.95
        utterance.volume = volume
        utterance.onstart = () => {
          if (runRef.current === run) setState({ status: 'speaking', index })
        }
        utterance.onend = () => {
          if (runRef.current === run && index === list.length - 1) setState(IDLE)
        }
        utterance.onerror = (event) => {
          if (runRef.current !== run) return
          runRef.current += 1
          window.speechSynthesis.cancel()
          const quiet = event.error === 'canceled' || event.error === 'interrupted'
          setState(quiet ? IDLE : { status: 'error', index: -1 })
        }
        window.speechSynthesis.speak(utterance)
      })
      setState({ status: 'speaking', index: 0 })
    },
    [volume, muted]
  )

  // O silenciamento é escolhido em Preferências, outra tela: ao sair desta,
  // a leitura já é cancelada abaixo.
  useEffect(() => {
    if (!speechSupported) return undefined
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return
      runRef.current += 1
      window.speechSynthesis.cancel()
      setState(IDLE)
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      runRef.current += 1
      window.speechSynthesis.cancel()
    }
  }, [])

  return {
    supported: speechSupported,
    status: state.status,
    index: state.index,
    speak,
    stop,
  }
}
