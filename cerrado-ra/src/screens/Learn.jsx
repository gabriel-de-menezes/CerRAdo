import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import Narration from '../components/Narration'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import SpeciesSwitcher from '../components/SpeciesSwitcher'
import { asset } from '../lib/assets'
import {
  cardFileName,
  narrationSegments,
  speciesFacts,
  speciesHref,
  speciesSheet,
  speciesSummary,
} from '../lib/species'

export default function Learn({ animal, discovered, isUnlocked, onRegister, preferences }) {
  const [justRegistered, setJustRegistered] = useState(false)
  const registeredRef = useRef(null)
  const sheet = speciesSheet(animal)
  // Sem resumo próprio, a primeira curiosidade já abre a ficha.
  const facts = animal.ficha?.length ? [] : speciesFacts(animal).slice(animal.resumo ? 0 : 1)

  useEffect(() => {
    if (justRegistered) registeredRef.current?.focus()
  }, [justRegistered])

  const register = () => {
    onRegister()
    setJustRegistered(true)
  }

  return (
    <Page back={{ href: '#/album', label: 'Álbum' }} variant="reading">
      <SpeciesSwitcher route="ficha" currentId={animal.id} isUnlocked={isUnlocked} />

      <article className="learn">
        <header className="learn__head">
          <PageTitle>{animal.nomeComum}</PageTitle>
          <p className="sci-name">{animal.nomeCientifico}</p>
          {animal.tituloCuriosidade && <p className="learn__tagline">{animal.tituloCuriosidade}</p>}
          <p className="lead">{speciesSummary(animal)}</p>
          <Narration segments={narrationSegments(animal)} preferences={preferences} />
        </header>

        <aside className="learn__aside">
          <Plate animal={animal} loading="eager" />
          <dl className="definition-list definition-list--compact">
            <div>
              <dt>Conservação</dt>
              <dd>{animal.statusConservacao}</dd>
            </div>
            <div>
              <dt>Alimentação</dt>
              <dd>{animal.dieta}</dd>
            </div>
            <div>
              <dt>Onde vive</dt>
              <dd>{animal.habitat}</dd>
            </div>
          </dl>
          <p className="source-note">Fontes: {animal.fonteRevisao}.</p>
          <a className="text-button" href={asset(animal.carta)} download={cardFileName(animal)}>
            <Icon name="download" size={20} />
            Baixar a carta
          </a>
        </aside>

        <div className="learn__body">
          {sheet.map((section) => (
            <section key={section.titulo} className="learn__section">
              <h2 className="section-title">{section.titulo}</h2>
              <p>{section.texto}</p>
            </section>
          ))}
          {facts.length > 0 && (
            <section className="learn__section">
              <h2 className="section-title">Curiosidades</h2>
              <ul className="fact-list">
                {facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <footer className="next-step">
          {discovered ? (
            <p
              className="next-step__state"
              ref={registeredRef}
              tabIndex={-1}
              role={justRegistered ? 'status' : undefined}
            >
              <Icon name="check" />
              {justRegistered ? 'Pronto! Já está no seu álbum.' : 'Esse já está no seu álbum.'}
            </p>
          ) : (
            <>
              <h2 className="section-title">Gostou de conhecer?</h2>
              <p>Cole a figurinha no seu álbum.</p>
              <div className="actions">
                <button type="button" className="button button--primary" onClick={register}>
                  <Icon name="album" />
                  Colar no álbum
                </button>
              </div>
            </>
          )}
          <div className="actions">
            <a className="button button--secondary" href={speciesHref('explorar', animal.id)}>
              <Icon name="cube" />
              Ver em 3D
            </a>
            <a className="button button--quiet" href="#/quiz">
              Fazer o quiz
            </a>
          </div>
        </footer>
      </article>
    </Page>
  )
}
