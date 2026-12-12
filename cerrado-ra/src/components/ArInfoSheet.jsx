import { useEffect, useRef, useState } from 'react'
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
import Plate from './Plate'

// Painel de informações do animal reconhecido pela câmera. Não é modal: a
// câmera e a barra continuam ativas atrás dele.
//
// Abre na metade de baixo (o animal continua à vista) e a alça no topo o
// leva para quase a tela toda, para ler com calma: um toque alterna os dois
// tamanhos, arrastar escolhe o mais próximo e arrastar bem para baixo fecha.
// Tudo rola junto, inclusive o cabeçalho compacto, que gruda no alto.
//
// Quem abre recria o painel a cada animal (key), e ao desmontar a leitura em
// voz alta é cancelada (useSpeech).

// Nível do estado de conservação, para a cor do selo (o texto vem inteiro).
function conservationLevel(text = '') {
  const value = text.toLowerCase()
  if (value.includes('pouco preocupante')) return 'ok'
  if (value.includes('quase')) return 'near'
  if (/vulner|perigo|ameaçad|criticamente/.test(value)) return 'risk'
  return 'unknown'
}

const DRAG_THRESHOLD = 6 // px até um toque virar arraste
const CLOSE_BELOW = 0.3 // fração da tela: soltar abaixo disso fecha
const FULL_ABOVE = 0.72 // soltar acima disso abre inteiro

export default function ArInfoSheet({ animal, preferences, modelPending, onClose }) {
  const titleRef = useRef(null)
  const sheetRef = useRef(null)
  const dragRef = useRef(null)
  const skipClickRef = useRef(false)
  const [size, setSize] = useState('half') // half | full
  const full = size === 'full'
  const level = conservationLevel(animal.statusConservacao)

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [animal.id])

  const onHandleDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const sheet = sheetRef.current
    if (!sheet) return
    // No toque, um arraste não gera clique: a marca do arraste anterior não
    // pode engolir este toque.
    skipClickRef.current = false
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragRef.current = {
      id: event.pointerId,
      y: event.clientY,
      height: sheet.getBoundingClientRect().height,
      moved: false,
    }
  }

  const onHandleMove = (event) => {
    const drag = dragRef.current
    const sheet = sheetRef.current
    if (!drag || drag.id !== event.pointerId || !sheet) return
    const dy = event.clientY - drag.y
    if (!drag.moved && Math.abs(dy) < DRAG_THRESHOLD) return
    drag.moved = true
    const max = sheet.parentElement?.clientHeight || window.innerHeight
    const height = Math.min(max, Math.max(96, drag.height - dy))
    sheet.dataset.dragging = ''
    sheet.style.height = `${height}px`
  }

  const onHandleEnd = (event) => {
    const drag = dragRef.current
    const sheet = sheetRef.current
    if (!drag || drag.id !== event.pointerId) return
    dragRef.current = null
    if (!drag.moved || !sheet) return
    // O toque virou arraste: o clique que vem em seguida não alterna o tamanho.
    skipClickRef.current = true
    const height = sheet.getBoundingClientRect().height
    const viewport = sheet.parentElement?.clientHeight || window.innerHeight
    delete sheet.dataset.dragging
    sheet.style.height = ''
    if (event.type === 'pointercancel') return
    if (height < viewport * CLOSE_BELOW) onClose()
    else setSize(height > viewport * FULL_ABOVE ? 'full' : 'half')
  }

  const onHandleClick = () => {
    if (skipClickRef.current) {
      skipClickRef.current = false
      return
    }
    setSize(full ? 'half' : 'full')
  }

  return (
    <section
      ref={sheetRef}
      className="ar-sheet"
      data-size={size}
      role="dialog"
      aria-modal="false"
      aria-labelledby="ar-sheet-titulo"
      id="ar-sheet"
    >
      <button
        type="button"
        className="ar-sheet__handle"
        aria-expanded={full}
        aria-controls="ar-sheet-conteudo"
        aria-label={full ? 'Reduzir informações' : 'Expandir informações'}
        title={full ? 'Reduzir' : 'Expandir'}
        onPointerDown={onHandleDown}
        onPointerMove={onHandleMove}
        onPointerUp={onHandleEnd}
        onPointerCancel={onHandleEnd}
        onClick={onHandleClick}
      >
        <span className="ar-sheet__grip" aria-hidden="true" />
      </button>

      <div className="ar-sheet__scroll" id="ar-sheet-conteudo">
        <header className="ar-sheet__head">
          <div className="ar-sheet__heading">
            <h2 id="ar-sheet-titulo" className="ar-sheet__title" ref={titleRef} tabIndex={-1}>
              {animal.nomeComum}
            </h2>
            <p className="ar-sheet__latin">
              <i>{animal.nomeCientifico}</i>
            </p>
          </div>
          <button
            type="button"
            className="ar-sheet__close"
            onClick={onClose}
            aria-label="Fechar informações"
            title="Fechar"
          >
            <Icon name="close" size={20} />
          </button>
        </header>

        <div className="ar-sheet__body">
          <div className="ar-sheet__hero">
            <Plate animal={animal} shape="wide" decorative loading="eager" className="ar-sheet__plate" />
            {animal.statusConservacao && (
              <p className={`ar-sheet__status ar-sheet__status--${level}`}>
                <span className="ar-sheet__status-label">Conservação</span>
                {animal.statusConservacao}
              </p>
            )}
          </div>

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
              Esse animal ainda não tem modelo 3D. A forma sobre a carta mostra que ela foi reconhecida.
            </p>
          )}

          <p className="ar-sheet__lead">{speciesSummary(animal)}</p>

          <dl className="ar-sheet__facts">
            <div>
              <dt>Alimentação</dt>
              <dd>{animal.dieta}</dd>
            </div>
            <div>
              <dt>Onde vive</dt>
              <dd>{animal.habitat}</dd>
            </div>
          </dl>

          {animal.hotspot && (
            <aside className="ar-sheet__highlight">
              <h3 className="ar-sheet__subtitle">{animal.hotspot.label}</h3>
              <p>{animal.hotspot.info}</p>
            </aside>
          )}

          <section aria-labelledby="ar-sheet-curiosidades">
            <h3 id="ar-sheet-curiosidades" className="ar-sheet__subtitle">
              Curiosidades
            </h3>
            <ul className="fact-list ar-sheet__curious">
              {speciesFacts(animal).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {animal.ficha?.length > 0 &&
            speciesSheet(animal).map((section) => (
              <section key={section.titulo} className="ar-sheet__section">
                <h3 className="ar-sheet__subtitle">{section.titulo}</h3>
                <p>{section.texto}</p>
              </section>
            ))}

          <footer className="ar-sheet__footer">
            <a className="button button--primary" href={speciesHref('ficha', animal.id)}>
              <Icon name="book" />
              Ler a ficha completa
            </a>
            <p className="ar-sheet__source">
              Abrir a ficha fecha a câmera. Fontes: {animal.fonteRevisao}.
            </p>
          </footer>
        </div>
      </div>
    </section>
  )
}
