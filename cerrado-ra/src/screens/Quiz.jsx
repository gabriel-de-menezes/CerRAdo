import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import Progress from '../components/Progress'
import Stars from '../components/Stars'
import { PASS_SCORE, QUIZ_LENGTH } from '../hooks/useProgress'
import { SPECIES, SPECIES_TOTAL, speciesHref, speciesNumber } from '../lib/species'

// Central de desafios: um por animal, na ordem da trilha. O próximo
// recomendado fica em destaque, mas qualquer um pode ser feito.
export default function Quiz({ isUnlocked, starsOf, nextId }) {
  const count = SPECIES.filter((animal) => isUnlocked(animal.id)).length

  return (
    <Page variant="narrow">
      <header className="screen-head">
        <PageTitle>Desafios</PageTitle>
        <p className="lead">
          Cada animal tem {QUIZ_LENGTH} perguntas. Acerte {PASS_SCORE} para ganhar a figurinha e
          todas para levar 3 estrelas.
        </p>
        <Progress count={count} total={SPECIES_TOTAL} />
      </header>

      <ol className="challenges">
        {SPECIES.map((animal) => {
          const done = isUnlocked(animal.id)
          const recommended = animal.id === nextId
          const classes = ['challenge-row', done && 'is-done', recommended && 'is-next']
            .filter(Boolean)
            .join(' ')
          return (
            <li key={animal.id} className={classes}>
              <Plate animal={animal} decorative className="challenge-row__plate" />
              <div className="challenge-row__body">
                <p className="challenge-row__number">
                  {speciesNumber(animal)}
                  {recommended && <span className="challenge-row__tag">Próximo da trilha</span>}
                </p>
                <h2 className="challenge-row__name">{animal.nomeComum}</h2>
                {done ? (
                  <Stars count={starsOf(animal.id)} />
                ) : (
                  <p className="challenge-row__state">Figurinha ainda não liberada</p>
                )}
              </div>
              <a
                className={recommended ? 'button button--primary' : 'button button--secondary'}
                href={speciesHref('desafio', animal.id)}
              >
                {done ? 'Refazer' : 'Jogar'}
                <span className="visually-hidden"> o desafio de {animal.nomeComum}</span>
                <Icon name="arrow" />
              </a>
            </li>
          )
        })}
      </ol>
    </Page>
  )
}
