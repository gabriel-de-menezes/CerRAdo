import { useState, useEffect } from 'react'

export default function CuriosityPanel({
  animal,
  onPlayNarration,
  isOpen = true,
  onClose,
  isPlayingAudio = false,
}) {
  const [isPlaying, setIsPlaying] = useState(isPlayingAudio)

  useEffect(() => {
    setIsPlaying(isPlayingAudio)
  }, [isPlayingAudio])

  if (!animal || !isOpen) return null

  const headline =
    animal.tituloCuriosidade ||
    (animal.curiosidades && animal.curiosidades[0]
      ? animal.curiosidades[0].split(',')[0] + '.'
      : 'O maior canídeo da América do Sul.')

  const handlePlayToggle = () => {
    const nextState = !isPlaying
    setIsPlaying(nextState)

    if (nextState) {
      if (animal.audio?.narracao && onPlayNarration) {
        onPlayNarration(animal.audio.narracao)
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        // Fallback de voz nativa de alta fidelidade
        window.speechSynthesis.cancel()
        const textToSpeak = `${animal.nomeComum}. ${headline} ${animal.curiosidades?.[0] || ''}`
        const utterance = new SpeechSynthesisUtterance(textToSpeak)
        utterance.lang = 'pt-BR'
        utterance.rate = 0.95
        utterance.onend = () => setIsPlaying(false)
        utterance.onerror = () => setIsPlaying(false)
        window.speechSynthesis.speak(utterance)
      }
    } else {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'var(--color-light-2, #F3EBDD)', // Fundo claro pergaminho dos slides
        color: 'var(--color-dark-1, #2A2418)',
        borderTopLeftRadius: '22px',
        borderTopRightRadius: '22px',
        padding: '12px 20px 20px',
        boxShadow: '0 -6px 24px rgba(0, 0, 0, 0.45)',
        zIndex: 50,
        fontFamily: 'var(--font-body)',
        transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        boxSizing: 'border-box',
      }}
    >
      {/* Puxador da gaveta central — Slide 3 / Mockup */}
      <div
        onClick={onClose}
        style={{
          width: '40px',
          height: '4px',
          backgroundColor: '#C9B48A',
          borderRadius: '2px',
          margin: '0 auto 12px',
          cursor: 'pointer',
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ flex: 1, paddingRight: '4px' }}>
          {/* Overline "CURIOSIDADE" em Terracota */}
          <span
            style={{
              fontSize: '0.74rem',
              letterSpacing: '1.2px',
              textTransform: 'uppercase',
              color: 'var(--color-terracota, #A6461F)',
              fontWeight: 800,
              display: 'block',
              marginBottom: '3px',
            }}
          >
            CURIOSIDADE
          </span>

          {/* Título Principal em Negrito */}
          <h3
            style={{
              margin: '0 0 3px',
              fontSize: '1.18rem',
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              color: 'var(--color-dark-1, #2A2418)',
              lineHeight: 1.25,
            }}
          >
            {headline}
          </h3>

          {/* Subtítulo informativo */}
          <p
            style={{
              margin: 0,
              fontSize: '0.82rem',
              color: '#6E6450',
              fontWeight: 500,
            }}
          >
            {isPlaying ? 'reproduzindo narração em áudio...' : 'toque para ouvir a narração'}
          </p>
        </div>

        {/* Botão de Play circular verde-folha — Slide 3 / Mockup */}
        <button
          onClick={handlePlayToggle}
          aria-label={isPlaying ? 'Pausar narração' : 'Tocar narração'}
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-verde-folha, #6B7A3A)',
            border: 'none',
            color: '#FFFFFF',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(107, 122, 58, 0.45)',
            transition: 'transform 0.15s ease, background-color 0.2s ease',
          }}
          onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.92)')}
          onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          {isPlaying ? (
            <span style={{ fontSize: '1.1rem' }}>⏸</span>
          ) : (
            <span style={{ fontSize: '1.2rem', marginLeft: '3px' }}>▶</span>
          )}
        </button>
      </div>
    </div>
  )
}
