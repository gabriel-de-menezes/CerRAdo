import { PASS_SCORE, QUIZ_LENGTH } from '../hooks/useProgress'
import { speciesHref } from '../lib/species'
import Icon from './Icon'
import Stars from './Stars'

// Convite para o desafio do animal, na ficha e na galeria 3D.
export default function ChallengeCall({ animal, stars, discovered }) {
  const href = speciesHref('desafio', animal.id)

  if (discovered) {
    return (
      <div className="challenge-call is-done">
        <p className="challenge-call__state">
          <Icon name="check" />
          Figurinha no seu álbum
          <Stars count={stars} />
        </p>
        {stars < 3 && (
          <a className="button button--secondary" href={href}>
            <Icon name="refresh" />
            Tentar 3 estrelas
          </a>
        )}
      </div>
    )
  }

  return (
    <div className="challenge-call">
      <h2 className="section-title">Pronto para o desafio?</h2>
      <p>
        Responda {QUIZ_LENGTH} perguntas sobre este animal. Acertando {PASS_SCORE}, a figurinha vai
        para o seu álbum.
      </p>
      <a className="button button--primary" href={href}>
        <Icon name="quiz" />
        Fazer o desafio
      </a>
    </div>
  )
}
