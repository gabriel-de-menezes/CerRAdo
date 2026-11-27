import { useEffect, useRef, useState } from 'react'
import ChallengeCall from '../components/ChallengeCall'
import Guide from '../components/Guide'
import Icon from '../components/Icon'
import Narration from '../components/Narration'
import Page, { PageTitle } from '../components/Page'
import SpeciesSwitcher from '../components/SpeciesSwitcher'
import Stage3D from '../components/Stage3D'
import { cardUrl } from '../lib/resources'
import {
  cardFileName,
  speciesHref,
  speciesSheet,
  speciesSummary,
  VIEW_LABELS,
} from '../lib/species'

// Falas do Lobito na lição.
const LESSON_TALK = {
  intro: 'Arraste o modelo para girar o bicho e use dois dedos para chegar pertinho. Quando quiser, toque em Continuar.',
  observe: 'Pegue o binóculo! Use os botões para ver o bicho de lado e de frente.',
  challenge: 'Você chegou ao fim da lição. Agora é com você: acerte 3 de 5 perguntas e a figurinha vai para o álbum!',
}

// Passos da lição: apresentação, "Repare bem" (com as vistas do modelo),
// as seções da ficha, um por vez, e o convite para o desafio no fim.
function lessonSteps(animal) {
  const steps = [{ kind: 'intro', titulo: `Conheça: ${animal.nomeComum}` }]
  if (animal.observar?.length || animal.hotspot) steps.push({ kind: 'observe', titulo: 'Repare bem' })
  speciesSheet(animal).forEach((section) =>
    steps.push({ kind: 'section', titulo: section.titulo, texto: section.texto })
  )
  steps.push({ kind: 'challenge', titulo: 'Hora do desafio!' })
  return steps
}

function stepSegments(animal, step) {
  switch (step.kind) {
    case 'intro':
      return [`${animal.nomeComum}.`, speciesSummary(animal)]
    case 'observe':
      return [
        ...(animal.observar || []).map((item) => `${item.titulo}. ${item.texto}`),
        animal.hotspot ? `${animal.hotspot.label}. ${animal.hotspot.info}` : '',
      ]
    case 'section':
      return [`${step.titulo}. ${step.texto}`]
    case 'challenge':
      return [LESSON_TALK.challenge]
    default:
      return []
  }
}

// Lição do animal: o modelo 3D fica no palco e o conteúdo avança em passos curtos.
export default function Learn({ animal, stars, discovered, isUnlocked, preferences }) {
  const viewerRef = useRef(null)
  const stepTitleRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [index, setIndex] = useState(0)
  const steps = lessonSteps(animal)
  const step = steps[index]
  const isFirst = index === 0
  const isLast = index === steps.length - 1
  const moved = useRef(false)

  // Foco no título do passo só depois de avançar ou voltar (não ao abrir).
  useEffect(() => {
    if (moved.current) stepTitleRef.current?.focus({ preventScroll: false })
  }, [index])

  const go = (delta) => {
    moved.current = true
    setIndex((value) => Math.min(steps.length - 1, Math.max(0, value + delta)))
  }

  const segments = stepSegments(animal, step).filter(Boolean)

  return (
    <Page back={{ href: '#/', label: 'Trilha' }} variant="explore">
      <SpeciesSwitcher route="ficha" currentId={animal.id} isUnlocked={isUnlocked} />

      <div className="lesson">
        <header className="lesson__head">
          <PageTitle>{animal.nomeComum}</PageTitle>
          <p className="sci-name">{animal.nomeCientifico}</p>
        </header>

        <Stage3D
          animal={animal}
          autoRotate={preferences.autoRotate}
          viewerRef={viewerRef}
          onReady={setReady}
          hint={isFirst}
          className="lesson__stage"
        />

        <section className="lesson__card" aria-labelledby="lesson-step">
          <div className="lesson__progress">
            <p className="lesson__count">
              Passo {index + 1} de {steps.length}
            </p>
            <ol className="lesson__dots" aria-hidden="true">
              {steps.map((item, itemIndex) => (
                <li
                  key={`${item.kind}-${item.titulo}`}
                  className={itemIndex < index ? 'is-done' : itemIndex === index ? 'is-current' : ''}
                />
              ))}
            </ol>
          </div>

          <div key={index} className="lesson__step">
            <h2 id="lesson-step" ref={stepTitleRef} tabIndex={-1} className="lesson__title">
              {step.titulo}
            </h2>

            {step.kind === 'intro' && (
              <>
                <Guide pose="wave" compact>
                  <p>{LESSON_TALK.intro}</p>
                </Guide>
                {animal.tituloCuriosidade && (
                  <p className="learn__tagline">{animal.tituloCuriosidade}</p>
                )}
                <p className="lead">{speciesSummary(animal)}</p>
                <dl className="definition-list definition-list--compact">
                  <div>
                    <dt>Alimentação</dt>
                    <dd>{animal.dieta}</dd>
                  </div>
                  <div>
                    <dt>Onde vive</dt>
                    <dd>{animal.habitat}</dd>
                  </div>
                  <div>
                    <dt>Conservação</dt>
                    <dd>{animal.statusConservacao}</dd>
                  </div>
                </dl>
              </>
            )}

            {step.kind === 'observe' && (
              <Guide pose="binoculars" compact>
                <p>{LESSON_TALK.observe}</p>
              </Guide>
            )}

            {step.kind === 'observe' && (
              <ul className="observe-list">
                {(animal.observar || []).map((item) => (
                  <li key={item.titulo}>
                    <h3>{item.titulo}</h3>
                    <p>{item.texto}</p>
                    {VIEW_LABELS[item.vista] && (
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => viewerRef.current?.view(item.vista)}
                        disabled={!ready}
                      >
                        <Icon name="eye" size={20} />
                        {VIEW_LABELS[item.vista]}
                      </button>
                    )}
                  </li>
                ))}
                {animal.hotspot && (
                  <li>
                    <h3>{animal.hotspot.label}</h3>
                    <p>{animal.hotspot.info}</p>
                  </li>
                )}
              </ul>
            )}

            {step.kind === 'section' && <p className="lesson__text">{step.texto}</p>}

            {step.kind === 'challenge' && (
              <>
                <Guide pose="point" compact>
                  <p>{LESSON_TALK.challenge}</p>
                </Guide>
                <ChallengeCall animal={animal} stars={stars} discovered={discovered} />
                <p className="source-note">Fontes: {animal.fonteRevisao}.</p>
                <div className="actions">
                  <a className="text-button" href={speciesHref('explorar', animal.id)}>
                    <Icon name="cube" size={20} />
                    Explorar em 3D
                  </a>
                  {cardUrl(animal) && (
                    <a className="text-button" href={cardUrl(animal)} download={cardFileName(animal)}>
                      <Icon name="download" size={20} />
                      Baixar a carta
                    </a>
                  )}
                </div>
              </>
            )}

            {segments.length > 0 && (
              <Narration segments={segments} preferences={preferences} label="Ouvir" />
            )}
          </div>

          <div className="lesson__nav">
            <button
              type="button"
              className="button button--secondary"
              onClick={() => go(-1)}
              disabled={isFirst}
            >
              <Icon name="back" />
              Voltar
            </button>
            {!isLast && (
              <button type="button" className="button button--primary" onClick={() => go(1)}>
                Continuar
                <Icon name="arrow" />
              </button>
            )}
          </div>
        </section>
      </div>
    </Page>
  )
}
