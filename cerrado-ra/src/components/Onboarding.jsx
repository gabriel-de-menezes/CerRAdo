import { useEffect, useRef, useState } from 'react'
import Guide from './Guide'
import { SPECIES_TOTAL } from '../lib/species'
import { PASS_SCORE, QUIZ_LENGTH } from '../hooks/useProgress'

const STEPS = [
  {
    pose: 'wave',
    text: 'Oi! Eu sou o Lobito, um lobo-guará, e vou ser o seu guia neste safari pelo Cerrado.',
  },
  {
    pose: 'point',
    text: `A trilha mostra os ${SPECIES_TOTAL} animais do safari. Toque em um deles para começar a lição.`,
  },
  {
    pose: 'think',
    text: `Na lição, você gira o animal em 3D e descobre curiosidades. Depois vem o desafio: acerte ${PASS_SCORE} de ${QUIZ_LENGTH} perguntas para ganhar a figurinha do álbum.`,
  },
  {
    pose: 'binoculars',
    text: 'Tem as cartas impressas? Abra a câmera, aponte para uma carta e veja o bicho aparecer em cima da mesa!',
  },
  {
    pose: 'celebrate',
    text: 'Pronto! Bora começar a aventura?',
  },
]

// Tutorial da primeira visita: falas do Lobito em sequência, sobre a página.
// onClose(started): started = true quando a pessoa termina com "Começar".
export default function Onboarding({ onClose, preferences }) {
  const [index, setIndex] = useState(0)
  const primaryRef = useRef(null)
  const panelRef = useRef(null)
  const step = STEPS[index]
  const isLast = index === STEPS.length - 1

  useEffect(() => {
    primaryRef.current?.focus()
  }, [index])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose(false)
      // Foco preso no balão enquanto o tutorial está aberto.
      if (event.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll('button')]
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        } else if (!panelRef.current.contains(document.activeElement)) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="onboarding" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="onboarding__panel" ref={panelRef}>
        <h2 id="onboarding-title" className="visually-hidden">
          Boas-vindas do Lobito
        </h2>
        <Guide
          key={index}
          pose={step.pose}
          say={step.text}
          preferences={preferences}
          live
          actions={
            <>
              <button
                ref={primaryRef}
                type="button"
                className="button button--primary"
                onClick={() => (isLast ? onClose(true) : setIndex((value) => value + 1))}
              >
                {isLast ? 'Começar' : 'Próximo'}
              </button>
              {!isLast && (
                <button type="button" className="button button--quiet" onClick={() => onClose(false)}>
                  Pular
                </button>
              )}
            </>
          }
        >
          <p>{step.text}</p>
        </Guide>
        <ol className="onboarding__dots" aria-label={`Fala ${index + 1} de ${STEPS.length}`}>
          {STEPS.map((item, itemIndex) => (
            <li key={item.pose} className={itemIndex === index ? 'is-current' : ''} />
          ))}
        </ol>
      </div>
    </div>
  )
}
