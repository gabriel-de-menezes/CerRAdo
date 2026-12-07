import { useState } from 'react'
import Guide from '../components/Guide'
import Icon from '../components/Icon'
import Onboarding from '../components/Onboarding'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import Progress from '../components/Progress'
import Stars from '../components/Stars'
import { asset } from '../lib/assets'
import { getSpecies, SPECIES, SPECIES_TOTAL, speciesHref, speciesNumber } from '../lib/species'
import { markTutorialSeen, tutorialSeen } from '../lib/tutorial'

const HERO_CARDS = ['seriema', 'onca-pintada', 'lobo-guara'].map(getSpecies)

// Posição horizontal de cada parada (em %), em zigue-zague, como uma trilha.
const TRAIL_X = [50, 76, 50, 24]
const trailX = (index) => TRAIL_X[index % TRAIL_X.length]

// Caminho tracejado ligando as paradas: cada parada ocupa 100 unidades de
// altura no viewBox. Cada trecho sai pela lateral do círculo, na altura do
// centro, e desce até o topo do próximo: assim não cruza o número e o nome,
// que ficam embaixo de cada círculo.
function trailPath(total) {
  let d = `M ${trailX(0)} 50`
  for (let i = 1; i < total; i++) {
    const fromY = (i - 1) * 100 + 50
    const toX = trailX(i)
    d += ` C ${toX} ${fromY}, ${toX} ${fromY}, ${toX} ${fromY + 100}`
  }
  return d
}

// Fala do Lobito sobre a trilha, conforme o progresso.
function trailTalk(count, next) {
  if (!next) {
    return {
      pose: 'celebrate',
      text: `Uau! Você completou o safari e colou as ${SPECIES_TOTAL} figurinhas. Que tal tentar 3 estrelas em todos?`,
    }
  }
  if (count === 0) {
    return {
      pose: 'point',
      text: `Primeira parada: ${next.nomeComum}. Toque nela na trilha para começar a lição!`,
    }
  }
  return {
    pose: 'wave',
    text: `Mandou bem! Você já tem ${count} de ${SPECIES_TOTAL} figurinhas. Próxima parada: ${next.nomeComum}.`,
  }
}

export default function Home({ count, isUnlocked, starsOf, nextId, preferences }) {
  const next = nextId ? getSpecies(nextId) : null
  const [tutorial, setTutorial] = useState(() => !tutorialSeen())
  const talk = trailTalk(count, next)

  const closeTutorial = (started) => {
    markTutorialSeen()
    setTutorial(false)
    if (started && next) {
      window.location.hash = speciesHref('ficha', next.id)
      return
    }
    // O tutorial some e o foco não pode ficar perdido: volta ao título da página.
    requestAnimationFrame(() => document.querySelector('#conteudo h1')?.focus())
  }

  return (
    <Page variant="home">
      {tutorial && <Onboarding onClose={closeTutorial} preferences={preferences} />}
      <div className="home-hero">
        <section className="home-intro" aria-labelledby="home-titulo">
          <PageTitle className="display">
            <span id="home-titulo">Um safari pelos bichos do Cerrado.</span>
          </PageTitle>
          <p className="lead">
            Siga a trilha: conheça cada animal em 3D, encare o desafio e cole a figurinha no seu
            álbum. Com as cartas na mão, aponte a câmera e veja o bicho aparecer na mesa.
          </p>
          <div className="actions">
            {next ? (
              <a className="button button--primary" href={speciesHref('ficha', next.id)}>
                <Icon name="arrow" />
                {count === 0 ? 'Começar a trilha' : `Continuar: ${next.nomeComum}`}
              </a>
            ) : (
              <a className="button button--primary" href="#/album">
                <Icon name="album" />
                Ver meu álbum completo
              </a>
            )}
            <a className="button button--secondary" href="#/camera">
              <Icon name="camera" />
              Abrir câmera
            </a>
          </div>
          <Progress count={count} total={SPECIES_TOTAL} className="home-intro__progress" />
        </section>

        <div className="home-cards" aria-hidden="true">
          {HERO_CARDS.map((animal) => (
            <img
              key={animal.id}
              src={asset(animal.carta)}
              alt=""
              width="1000"
              height="1400"
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </div>

      <section className="trail" aria-labelledby="trilha-titulo">
        <h2 id="trilha-titulo" className="section-title trail__title">
          A trilha do safari
        </h2>
        <p className="trail__lead">
          A trilha sugere uma ordem, mas você pode visitar qualquer animal quando quiser.
        </p>
        <Guide pose={talk.pose} say={talk.text} preferences={preferences} className="trail__guide">
          <p>{talk.text}</p>
        </Guide>

        <div className="trail__map" style={{ '--stops': SPECIES_TOTAL }}>
          <svg
            className="trail__path"
            viewBox={`0 0 100 ${SPECIES_TOTAL * 100}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d={trailPath(SPECIES_TOTAL)} vectorEffect="non-scaling-stroke" />
          </svg>

          <ol className="trail__stops">
            {SPECIES.map((animal, index) => {
              const done = isUnlocked(animal.id)
              const isNext = animal.id === nextId
              const classes = ['trail__stop', done && 'is-done', isNext && 'is-next']
                .filter(Boolean)
                .join(' ')
              return (
                <li key={animal.id} className={classes} style={{ '--x': `${trailX(index)}%` }}>
                  <a className="trail__link" href={speciesHref('ficha', animal.id)}>
                    <span className="trail__badge">
                      <Plate animal={animal} decorative className="trail__plate" />
                      {done && (
                        <span className="trail__check" aria-hidden="true">
                          <Icon name="check" size={16} />
                        </span>
                      )}
                    </span>
                    <span className="trail__label">
                      <span className="trail__number" aria-hidden="true">
                        {speciesNumber(animal)}
                      </span>
                      <span className="trail__name">{animal.nomeComum}</span>
                      {done ? (
                        <Stars count={starsOf(animal.id)} size={16} />
                      ) : isNext ? (
                        <span className="trail__tag">
                          {count === 0 ? 'Comece aqui' : 'Próxima parada'}
                        </span>
                      ) : (
                        <span className="visually-hidden">, figurinha ainda não liberada</span>
                      )}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <p className="home-help">
        Primeira vez por aqui? <a href="#/como-usar">Veja como funciona</a>.
      </p>
    </Page>
  )
}
