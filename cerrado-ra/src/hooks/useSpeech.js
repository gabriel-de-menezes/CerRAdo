import { useCallback, useEffect, useRef, useState } from 'react'
import available from '../data/narracoes.json'
import { asset } from '../lib/assets'
import { narrationKey, splitSentences } from '../lib/narrationKey'

// Leitura em voz alta. Cada trecho toca o áudio gravado com voz neural em
// public/narracao (gerado por `npm run narracoes`), baixado só quando a
// pessoa toca em "Ouvir". Se um trecho não tiver áudio (texto novo ainda sem
// gerar, falha de rede), ele é lido pela voz sintetizada do navegador.

const ttsSupported =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance === 'function'

const audioSupported = typeof window !== 'undefined' && typeof window.Audio === 'function'

export const speechSupported = audioSupported || ttsSupported

const AVAILABLE = new Set(available)
const IDLE = { status: 'idle', index: -1 }
// Pausa curta entre trechos, como quem respira antes do próximo parágrafo.
const GAP_MS = 250

const audioUrl = (key) => asset(`narracao/${key}.mp3`)

// Transforma os trechos em itens tocáveis: o áudio do trecho inteiro; ou,
// em falas montadas (placar, progresso), o áudio de cada frase; ou, sem
// áudio, o texto para a voz do navegador.
function plan(segments) {
  const items = []
  segments.forEach((text, index) => {
    if (!text) return
    const key = narrationKey(text)
    if (audioSupported && AVAILABLE.has(key)) {
      items.push({ index, text, url: audioUrl(key) })
      return
    }
    const sentences = splitSentences(text)
    const keys = sentences.map(narrationKey)
    if (audioSupported && sentences.length > 1 && keys.every((k) => AVAILABLE.has(k))) {
      sentences.forEach((sentence, i) => items.push({ index, text: sentence, url: audioUrl(keys[i]) }))
      return
    }
    if (ttsSupported) items.push({ index, text })
  })
  return items
}

// Um só elemento de áudio para o app todo: no iOS, depois do primeiro
// toque ele pode tocar os trechos seguintes sem novo gesto.
let sharedAudio = null
function getAudio() {
  if (!sharedAudio) {
    sharedAudio = new window.Audio()
    sharedAudio.preload = 'auto'
  }
  return sharedAudio
}

// Só uma leitura por vez: começar outra (por exemplo, o Lobito enquanto a
// ficha é lida) encerra a anterior.
let active = null // { owner, stop }

export function useSpeech({ volume = 1, muted = false } = {}) {
  const [state, setState] = useState(IDLE) // status: idle | speaking | error
  const runRef = useRef(0)
  const timerRef = useRef(0)
  const utteranceRef = useRef(null) // evita que o Chrome descarte a fala no meio
  const ownerRef = useRef({}) // identifica esta instância como dona da leitura

  // Interrompe o que estiver tocando, sem mexer no estado da tela.
  const halt = useCallback(() => {
    runRef.current += 1
    clearTimeout(timerRef.current)
    if (sharedAudio) {
      sharedAudio.onended = null
      sharedAudio.onerror = null
      sharedAudio.pause()
    }
    if (ttsSupported && utteranceRef.current) {
      utteranceRef.current = null
      window.speechSynthesis.cancel()
    }
  }, [])

  const stop = useCallback(() => {
    halt()
    setState(IDLE)
    if (active?.owner === ownerRef.current) active = null
  }, [halt])

  const speak = useCallback(
    (segments) => {
      if (!speechSupported || muted) return
      if (active && active.owner !== ownerRef.current) active.stop()
      halt()
      active = { owner: ownerRef.current, stop }
      const run = runRef.current
      const items = plan(segments)
      if (!items.length) return
      const alive = () => runRef.current === run

      const finish = (status = 'idle') => {
        if (!alive()) return
        halt()
        setState(status === 'error' ? { status: 'error', index: -1 } : IDLE)
        if (active?.owner === ownerRef.current) active = null
      }

      const next = (position) => {
        if (!alive()) return
        if (position >= items.length) return finish()
        timerRef.current = setTimeout(() => play(position), position === 0 ? 0 : GAP_MS)
      }

      const speakText = (item, position) => {
        if (!ttsSupported) return next(position + 1)
        // Mesma configuração usada desde a primeira versão do app.
        const utterance = new window.SpeechSynthesisUtterance(item.text)
        utterance.lang = 'pt-BR'
        utterance.rate = 0.95
        utterance.volume = volume
        utterance.onend = () => next(position + 1)
        utterance.onerror = (event) => {
          if (!alive()) return
          const quiet = event.error === 'canceled' || event.error === 'interrupted'
          finish(quiet ? 'idle' : 'error')
        }
        utteranceRef.current = utterance
        window.speechSynthesis.cancel()
        window.speechSynthesis.speak(utterance)
      }

      const play = (position) => {
        if (!alive()) return
        const item = items[position]
        setState({ status: 'speaking', index: item.index })
        if (!item.url) return speakText(item, position)

        const audio = getAudio()
        audio.onended = () => next(position + 1)
        // Áudio indisponível (rede, arquivo ausente): lê com a voz do navegador.
        audio.onerror = () => {
          audio.onended = null
          audio.onerror = null
          if (alive()) speakText(item, position)
        }
        audio.volume = Math.min(1, Math.max(0, volume))
        audio.src = item.url
        audio.play().catch((error) => {
          if (!alive()) return
          if (error?.name === 'NotAllowedError') finish('error')
          // Outras falhas chegam também por onerror, que já cuida da troca.
        })

        // Adianta o download do próximo áudio.
        const upcoming = items[position + 1]
        if (upcoming?.url) fetch(upcoming.url).catch(() => {})
      }

      // A primeira reprodução acontece dentro do toque em "Ouvir", sem
      // atraso, para que o navegador permita o som.
      play(0)
    },
    [volume, muted, halt, stop]
  )

  // O silenciamento é escolhido em Preferências, outra tela: ao sair desta,
  // a leitura já é cancelada abaixo.
  useEffect(() => {
    if (!speechSupported) return undefined
    const owner = ownerRef.current
    const onHide = () => {
      if (document.visibilityState === 'hidden') stop()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      if (active?.owner === owner) stop()
      else runRef.current += 1
    }
  }, [stop])

  return {
    supported: speechSupported,
    status: state.status,
    index: state.index,
    speak,
    stop,
  }
}
