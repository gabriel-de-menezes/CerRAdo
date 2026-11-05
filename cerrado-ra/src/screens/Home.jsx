import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import Progress from '../components/Progress'
import { SPECIES, SPECIES_TOTAL, speciesHref, speciesNumber } from '../lib/species'

export default function Home({ count, isUnlocked }) {
  return (
    <Page variant="home">
      <section className="home-intro" aria-labelledby="home-titulo">
        <p className="kicker">Guia de campo · Fauna do Cerrado</p>
        <PageTitle className="display">
          <span id="home-titulo">Cinco animais do Cerrado, de perto.</span>
        </PageTitle>
        <p className="lead">
          Aponte a câmera para as cartas, gire os animais em 3D, leia as fichas e monte o seu
          álbum de campo.
        </p>
        <div className="actions">
          <a className="button button--primary" href="#/camera">
            <Icon name="camera" />
            Abrir câmera
          </a>
          <a className="button button--secondary" href="#/album">
            <Icon name="album" />
            Conhecer os animais
          </a>
        </div>
        <Progress count={count} total={SPECIES_TOTAL} className="home-intro__progress" />
      </section>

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
            Quiz final
          </h2>
          <p>
            Cinco perguntas, uma sobre cada animal. Dá para responder a qualquer momento, mesmo
            sem o álbum completo.
          </p>
        </div>
        <a className="button button--secondary" href="#/quiz">
          <Icon name="quiz" />
          Fazer o quiz
        </a>
      </section>

      <p className="home-help">
        Primeira visita? <a href="#/como-usar">Veja como usar em três passos</a>.
      </p>
    </Page>
  )
}
