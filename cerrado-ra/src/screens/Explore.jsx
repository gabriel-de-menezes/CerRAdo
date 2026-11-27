import { useRef, useState } from 'react'
import ChallengeCall from '../components/ChallengeCall'
import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import SpeciesSound from '../components/SpeciesSound'
import SpeciesSwitcher from '../components/SpeciesSwitcher'
import Stage3D from '../components/Stage3D'
import { modelUrl } from '../lib/resources'
import { speciesFacts, speciesHref, VIEW_LABELS } from '../lib/species'

// Galeria 3D livre: girar, aproximar e observar o animal, sem roteiro.
export default function Explore({ animal, stars, discovered, isUnlocked, preferences }) {
  const { autoRotate, muted, narrationVolume } = preferences
  const viewerRef = useRef(null)
  const hasModel = Boolean(modelUrl(animal))
  const [ready, setReady] = useState(false)
  const observe = animal.observar || []
  const name = animal.nomeComum

  return (
    <Page back={{ href: '#/album', label: 'Álbum' }} variant="explore">
      <SpeciesSwitcher route="explorar" currentId={animal.id} isUnlocked={isUnlocked} />

      <div className="explore">
        <header className="explore__head">
          <PageTitle>{name}</PageTitle>
          <p className="sci-name">{animal.nomeCientifico}</p>
        </header>

        <Stage3D
          animal={animal}
          autoRotate={autoRotate}
          viewerRef={viewerRef}
          onReady={setReady}
          fallbackHref={speciesHref('ficha', animal.id)}
        />

        <div className="explore__panel">
          <ChallengeCall animal={animal} stars={stars} discovered={discovered} />

          {!hasModel && (
            <div className="placeholder-note">
              <Plate animal={animal} className="placeholder-note__plate" />
              <div>
                <h2 className="placeholder-note__title">Esse ainda não tem modelo 3D</h2>
                <p>Enquanto isso, veja a ilustração e leia a ficha.</p>
              </div>
            </div>
          )}

          {observe.length > 0 && (
            <section className="panel-section" aria-labelledby="observar">
              <h2 id="observar" className="section-title">
                Repare bem
              </h2>
              <ul className="observe-list">
                {observe.map((item) => (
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
              </ul>
            </section>
          )}

          {animal.hotspot && (
            <section className="panel-section" aria-labelledby="destaque">
              <h2 id="destaque" className="section-title">
                {animal.hotspot.label}
              </h2>
              <p>{animal.hotspot.info}</p>
            </section>
          )}

          <section className="panel-section" aria-labelledby="curiosidades">
            <h2 id="curiosidades" className="section-title">
              Curiosidades
            </h2>
            <ul className="fact-list">
              {speciesFacts(animal).map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </section>

          <SpeciesSound animal={animal} muted={muted} volume={narrationVolume} />

          <div className="actions">
            <a className="button button--secondary" href={speciesHref('ficha', animal.id)}>
              <Icon name="book" />
              Ler a ficha
            </a>
          </div>
        </div>
      </div>
    </Page>
  )
}
