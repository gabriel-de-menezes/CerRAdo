import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import Progress from '../components/Progress'
import { asset } from '../lib/assets'
import { getSpecies, SPECIES, SPECIES_TOTAL, speciesHref, speciesNumber } from '../lib/species'

const HERO_CARDS = ['seriema', 'onca-pintada', 'lobo-guara'].map(getSpecies)

export default function Home({ count, isUnlocked }) {
  return (
    <Page variant="home">
      <div className="home-hero">
        <section className="home-intro" aria-labelledby="home-titulo">
          <PageTitle className="display">
            <span id="home-titulo">Os bichos do Cerrado saem da carta.</span>
          </PageTitle>
          <p className="lead">
            Aponte a câmera para uma carta e veja o animal aparecer na sua frente. Depois é só
            girar, chegar pertinho e completar o seu álbum.
          </p>
          <div className="actions">
            <a className="button button--primary" href="#/camera">
              <Icon name="camera" />
              Abrir câmera
            </a>
            <a className="button button--secondary" href="#/album">
              <Icon name="album" />
              Ver os animais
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

      <section className="frieze" aria-labelledby="frieze-titulo">
        <h2 id="frieze-titulo" className="visually-hidden">
          Os animais do guia
        </h2>
        <ol className="frieze__list">
          {SPECIES.map((animal, index) => (
            <li key={animal.id} className={`frieze__item frieze__item--${index + 1}`}>
              <a className="frieze__link" href={speciesHref('ficha', animal.id)}>
                <Plate
                  animal={animal}
                  shape={index === SPECIES_TOTAL - 1 ? 'wide' : 'tall'}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  decorative
                />
                <span className="frieze__caption">
                  <span className="frieze__number" aria-hidden="true">
                    {speciesNumber(animal)}
                  </span>
                  <span className="frieze__name">{animal.nomeComum}</span>
                  <i className="frieze__latin">{animal.nomeCientifico}</i>
                  {isUnlocked(animal.id) && <span className="visually-hidden">, no seu álbum</span>}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-quiz" aria-labelledby="quiz-convite">
        <div>
          <h2 id="quiz-convite" className="section-title">
            Topa um desafio?
          </h2>
          <p>Cinco perguntas, uma para cada bicho. Quantas você acerta?</p>
        </div>
        <a className="button button--secondary" href="#/quiz">
          <Icon name="quiz" />
          Fazer o quiz
        </a>
      </section>

      <p className="home-help">
        Primeira vez por aqui? <a href="#/como-usar">Veja como funciona</a>.
      </p>
    </Page>
  )
}
