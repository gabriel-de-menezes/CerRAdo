import { useEffect, useRef } from 'react'
import Icon from './Icon'

// Painel de informações sobre a câmera. Não é modal: a câmera e a barra
// continuam ativas atrás dele e ele ocupa só parte da tela.
export default function ArInfoSheet({ animal, onClose }) {
  const titleRef = useRef(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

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
        {animal.resumo && <p>{animal.resumo}</p>}

        <dl className="definition-list">
          <div>
            <dt>Dieta</dt>
            <dd>{animal.dieta}</dd>
          </div>
          <div>
            <dt>Habitat</dt>
            <dd>{animal.habitat}</dd>
          </div>
          <div>
            <dt>Conservação</dt>
            <dd>{animal.statusConservacao}</dd>
          </div>
        </dl>

        {animal.curiosidades?.length > 0 && (
          <>
            <h3 className="ar-sheet__subtitle">Curiosidades</h3>
            <ul className="ar-sheet__list">
              {animal.curiosidades.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {animal.ficha?.map((section) => (
          <div key={section.titulo}>
            <h3 className="ar-sheet__subtitle">{section.titulo}</h3>
            <p>{section.texto}</p>
          </div>
        ))}

        {animal.fonteRevisao && <p className="ar-sheet__source">Fonte: {animal.fonteRevisao}</p>}
      </div>
    </section>
  )
}
