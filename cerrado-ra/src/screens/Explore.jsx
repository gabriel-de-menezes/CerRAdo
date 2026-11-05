import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import LoadBoundary from '../components/LoadBoundary'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import SpeciesSound from '../components/SpeciesSound'
import SpeciesSwitcher from '../components/SpeciesSwitcher'
import { modelUrl } from '../lib/resources'
import { speciesFacts, speciesHref, speciesNumber } from '../lib/species'

// O Three.js só é baixado quando a exploração 3D é aberta.
const ModelViewer = lazy(() => import('../components/ModelViewer'))

const VIEW_LABELS = { lado: 'Ver de lado', frente: 'Ver de frente' }

export default function Explore({ animal, discovered, isUnlocked, onModelLoaded, preferences }) {
  const { autoRotate, muted, narrationVolume } = preferences
  const viewerRef = useRef(null)
  const hotspotTitleRef = useRef(null)
  const src = modelUrl(animal)
  const hasModel = Boolean(src)
  const [status, setStatus] = useState('loading') // loading | ready | error | nowebgl
  const [progress, setProgress] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [clips, setClips] = useState([])
  const [playing, setPlaying] = useState(null)
  const [discoveredBefore] = useState(discovered)
  const onModelLoadedRef = useRef(onModelLoaded)

  useEffect(() => {
    onModelLoadedRef.current = onModelLoaded
  }, [onModelLoaded])

  // O álbum só registra a espécie quando o modelo real carregou. A forma
  // neutra das espécies sem modelo não conta.
  useEffect(() => {
    if (status === 'ready' && hasModel) onModelLoadedRef.current?.()
  }, [status, hasModel])

  const handleStatus = useCallback((next) => setStatus(next), [])
  const handleProgress = useCallback((value) => setProgress(value), [])
  const handleClips = useCallback((names) => setClips(names), [])

  const retry = () => {
    setStatus('loading')
    setProgress(null)
    setClips([])
    setPlaying(null)
    setAttempt((value) => value + 1)
  }

  const toggleClip = (name) => {
    if (playing === name) {
      viewerRef.current?.stopClip()
      setPlaying(null)
    } else {
      viewerRef.current?.playClip(name)
      setPlaying(name)
    }
  }

  const ready = status === 'ready'
  const observe = animal.observar || []
  const name = animal.nomeComum

  return (
    <Page back={{ href: '#/album', label: 'Álbum' }} variant="explore">
      <SpeciesSwitcher route="explorar" currentId={animal.id} isUnlocked={isUnlocked} />

      <div className="explore">
        <header className="explore__head">
          <p className="kicker">
            {speciesNumber(animal)} · {hasModel ? 'Modelo 3D' : 'Modelo 3D em preparação'}
          </p>
          <PageTitle>{name}</PageTitle>
          <p className="sci-name">{animal.nomeCientifico}</p>
        </header>

        <section className="viewer" aria-label="Visualizador 3D">
          <div
            className={hasModel ? 'viewer__frame' : 'viewer__frame viewer__frame--placeholder'}
            aria-busy={status === 'loading'}
          >
            {status !== 'nowebgl' && (
              <LoadBoundary key={attempt} onError={() => setStatus('error')}>
                <Suspense fallback={null}>
                  <ModelViewer
                    ref={viewerRef}
                    src={src}
                    label={
                      hasModel
                        ? `Modelo 3D: ${name}. Use as setas para girar e as teclas mais e menos para aproximar.`
                        : `Forma geométrica neutra; o modelo 3D de ${name} está em preparação. Use as setas para girar e as teclas mais e menos para aproximar.`
                    }
                    autoRotate={autoRotate}
                    hotspot={hasModel && animal.hotspot?.point ? animal.hotspot : null}
                    onHotspot={() => hotspotTitleRef.current?.focus()}
                    onStatus={handleStatus}
                    onProgress={handleProgress}
                    onClips={handleClips}
                  />
                </Suspense>
              </LoadBoundary>
            )}

            {!hasModel && ready && (
              <p className="viewer__label">Modelo 3D em preparação</p>
            )}

            {status === 'loading' && (
              <div className="viewer__overlay" role="status">
                <p>
                  Carregando o modelo 3D
                  {progress != null && ` (${Math.round(progress * 100)}%)`}
                </p>
                <div className="meter" aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress ?? 0.05})` }} />
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="viewer__overlay" role="alert">
                <p className="viewer__overlay-title">O modelo 3D não carregou.</p>
                <p>Verifique a conexão com a internet e tente de novo.</p>
                <button type="button" className="button button--primary" onClick={retry}>
                  <Icon name="refresh" />
                  Tentar de novo
                </button>
              </div>
            )}

            {status === 'nowebgl' && (
              <div className="viewer__overlay" role="alert">
                <p className="viewer__overlay-title">Este navegador não exibe gráficos 3D.</p>
                <p>O WebGL está indisponível ou desativado. Tente outro navegador ou leia a ficha.</p>
                <div className="actions actions--center">
                  <button type="button" className="button button--secondary" onClick={retry}>
                    <Icon name="refresh" />
                    Tentar de novo
                  </button>
                  <a className="button button--quiet" href={speciesHref('ficha', animal.id)}>
                    Ler a ficha
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="viewer__toolbar" role="toolbar" aria-label="Ajustar a vista">
            <button
              type="button"
              className="icon-button"
              onClick={() => viewerRef.current?.rotate(-1)}
              disabled={!ready}
              aria-label="Girar para a esquerda"
              title="Girar para a esquerda"
            >
              <Icon name="rotateLeft" />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => viewerRef.current?.rotate(1)}
              disabled={!ready}
              aria-label="Girar para a direita"
              title="Girar para a direita"
            >
              <Icon name="rotateRight" />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => viewerRef.current?.zoom(1)}
              disabled={!ready}
              aria-label="Aproximar"
              title="Aproximar"
            >
              <Icon name="plus" />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => viewerRef.current?.zoom(-1)}
              disabled={!ready}
              aria-label="Afastar"
              title="Afastar"
            >
              <Icon name="minus" />
            </button>
            <button
              type="button"
              className="button button--quiet viewer__reset"
              onClick={() => viewerRef.current?.reset()}
              disabled={!ready}
            >
              <Icon name="reset" />
              Restaurar vista
            </button>
          </div>

          {clips.length > 0 && (
            <div className="viewer__clips" role="group" aria-label="Animações do modelo">
              {clips.map((clip) => (
                <button
                  key={clip}
                  type="button"
                  className="button button--quiet"
                  aria-pressed={playing === clip}
                  onClick={() => toggleClip(clip)}
                >
                  <Icon name={playing === clip ? 'stop' : 'play'} />
                  {clip}
                </button>
              ))}
            </div>
          )}

          <p className="viewer__hint">
            Arraste para girar. Use dois dedos ou a roda do mouse para aproximar.
          </p>
        </section>

        <div className="explore__panel">
          {ready && hasModel && (
            <p className="notice notice--success" role="status">
              <Icon name="check" />
              <span>
                {discoveredBefore
                  ? `${name}: já está no seu álbum.`
                  : `${name}: registro feito no seu álbum.`}{' '}
                <a href="#/album">Abrir álbum</a>
              </span>
            </p>
          )}

          {!hasModel && (
            <div className="placeholder-note">
              <Plate animal={animal} className="placeholder-note__plate" />
              <div>
                <h2 className="placeholder-note__title">Modelo 3D em preparação</h2>
                <p>
                  A forma geométrica no visualizador é neutra e não representa o animal. Veja o
                  animal na ilustração e leia a ficha; ao final da leitura, dá para registrar no
                  álbum.
                </p>
              </div>
            </div>
          )}

          {observe.length > 0 && (
            <section className="panel-section" aria-labelledby="observar">
              <h2 id="observar" className="section-title">
                O que observar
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
              <h2 id="destaque" ref={hotspotTitleRef} tabIndex={-1} className="section-title">
                Em destaque: {animal.hotspot.label}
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
            <a className="button button--quiet" href="#/quiz">
              Fazer o quiz final
            </a>
          </div>
        </div>
      </div>
    </Page>
  )
}
