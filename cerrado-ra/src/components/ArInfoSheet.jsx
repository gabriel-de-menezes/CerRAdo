import { useEffect, useRef } from 'react'
import { speechSupported } from '../hooks/useSpeech'
import {
  narrationSegments,
  speciesFacts,
  speciesHref,
  speciesSheet,
  speciesSummary,
} from '../lib/species'
import Icon from './Icon'
import Narration from './Narration'

// Painel de informações do animal reconhecido pela câmera. Não é modal: a
// câmera e a barra continuam ativas atrás dele e ele ocupa só parte da tela.
// Quem abre recria o painel a cada animal (key), e ao desmontar a leitura em
// voz alta é cancelada (useSpeech).
// focus: title | hotspot — onde o foco entra ao abrir.
export default function ArInfoSheet({ animal, preferences, modelPending, focus, onClose }) {
  const titleRef = useRef(null)
  const hotspotRef = useRef(null)

  useEffect(() => {
    const element = focus === 'hotspot' ? hotspotRef.current || titleRef.current : titleRef.current
    element?.focus()
    if (focus === 'hotspot') element?.scrollIntoView?.({ block: 'nearest' })
  }, [animal.id, focus])

  return (
    <section
      className="ar-sheet"
      role="dialog"
      aria-modal="false"
      aria-labelledby="ar-sheet-titulo"
      id="ar-sheet"
    >
      <div className="ar-sheet__head">
        <div>
          <h2 id="ar-sheet-titulo" className="ar-sheet__title" ref={titleRef} tabIndex={-1}>
            {animal.nomeComum}
          </h2>
          <p className="ar-sheet__latin">
            <i>{animal.nomeCientifico}</i>
          </p>
        </div>
        <button type="button" className="button button--quiet ar-sheet__close" onClick={onClose}>
          <Icon name="close" />
          Fechar informações
        </button>
      </div>

      <div className="ar-sheet__body">
        {preferences &&
          (preferences.muted && speechSupported ? (
            // Sem link para Preferências aqui: sair da tela fecharia a câmera.
            <p className="narration__note">
              <Icon name="speakerOff" size={20} />
              Som desligado em Preferências.
            </p>
          ) : (
            <Narration segments={narrationSegments(animal)} preferences={preferences} />
          ))}

        {modelPending && (
          <p className="notice">
            Modelo 3D em preparação. A forma sobre a carta só indica que ela foi reconhecida.
          </p>
        )}

        <p>{speciesSummary(animal)}</p>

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

        {animal.hotspot && (
          <div>
            <h3 className="ar-sheet__subtitle" ref={hotspotRef} tabIndex={-1}>
              {animal.hotspot.label}
            </h3>
            <p>{animal.hotspot.info}</p>
          </div>
        )}

        <div>
          <h3 className="ar-sheet__subtitle">Curiosidades</h3>
          <ul className="fact-list">
            {speciesFacts(animal).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        {animal.ficha?.length > 0 &&
          speciesSheet(animal).map((section) => (
            <div key={section.titulo}>
              <h3 className="ar-sheet__subtitle">{section.titulo}</h3>
              <p>{section.texto}</p>
            </div>
          ))}

        <p className="ar-sheet__source">
          Fontes: {animal.fonteRevisao}.{' '}
          <a href={speciesHref('ficha', animal.id)}>Abrir a ficha completa</a> (fecha a câmera)
          {modelPending && '; nela você pode registrar o animal no álbum'}.
        </p>
      </div>
    </section>
  )
}
