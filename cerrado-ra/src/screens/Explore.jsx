import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import LoadBoundary from '../components/LoadBoundary'
import Page, { PageTitle } from '../components/Page'
import { asset } from '../lib/assets'

// O Three.js só é baixado quando a exploração 3D é aberta.
const ModelViewer = lazy(() => import('../components/ModelViewer'))

const VIEW_LABELS = { lado: 'Ver de lado', frente: 'Ver de frente' }

export default function Explore({ animal, discovered, onModelLoaded, autoRotate }) {
  const viewerRef = useRef(null)
  const [status, setStatus] = useState('loading') // loading | ready | error | nowebgl
  const [progress, setProgress] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [discoveredBefore] = useState(discovered)
  const onModelLoadedRef = useRef(onModelLoaded)

  useEffect(() => {
    onModelLoadedRef.current = onModelLoaded
  }, [onModelLoaded])

  // O álbum só registra a espécie depois que o modelo carregou de verdade.
  useEffect(() => {
    if (status === 'ready') onModelLoadedRef.current?.()
  }, [status])

  const handleStatus = useCallback((next) => setStatus(next), [])
  const handleProgress = useCallback((value) => setProgress(value), [])

  const retry = () => {
    setStatus('loading')
    setProgress(null)
    setAttempt((value) => value + 1)
  }

  const ready = status === 'ready'

  return (
    <Page back={{ href: '#/', label: 'Início' }} variant="explore">
      <div className="explore">
        <header className="explore__head">
          <PageTitle>{animal.nomeComum} em 3D</PageTitle>
          <p className="sci-name">{animal.nomeCientifico}</p>
        </header>

        <section className="viewer" aria-label="Modelo 3D">
          <div className="viewer__frame" aria-busy={status === 'loading'}>
            {status !== 'nowebgl' && (
              <LoadBoundary key={attempt} onError={() => setStatus('error')}>
                <Suspense fallback={null}>
                  <ModelViewer
                    ref={viewerRef}
                    src={asset(animal.modelo)}
                    label={`Modelo 3D do ${animal.nomeComum}. Use as setas para girar e as teclas mais e menos para aproximar.`}
                    autoRotate={autoRotate}
                    onStatus={handleStatus}
                    onProgress={handleProgress}
                  />
                </Suspense>
              </LoadBoundary>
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
                <p>
                  O WebGL está indisponível ou desativado. Tente outro navegador ou leia a ficha
                  do lobo-guará.
                </p>
                <div className="actions actions--center">
                  <button type="button" className="button button--secondary" onClick={retry}>
                    <Icon name="refresh" />
                    Tentar de novo
                  </button>
                  <a className="button button--quiet" href="#/ficha">
                    Ler a ficha
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="viewer__toolbar" role="toolbar" aria-label="Ajustar a vista do modelo">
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
          <p className="viewer__hint">
            Arraste para girar. Use dois dedos ou a roda do mouse para aproximar.
          </p>
        </section>

        <div className="explore__panel">
          {ready && (
            <p className="notice notice--success" role="status">
              <Icon name="check" />
              <span>
                {discoveredBefore
                  ? 'O lobo-guará já está no seu álbum.'
                  : 'Lobo-guará registrado no seu álbum.'}{' '}
                <a href="#/album">Abrir álbum</a>
              </span>
            </p>
          )}

          <section className="panel-section" aria-labelledby="observar">
            <h2 id="observar" className="section-title">
              O que observar
            </h2>
            <ul className="observe-list">
              {animal.observar.map((item) => (
                <li key={item.titulo}>
                  <h3>{item.titulo}</h3>
                  <p>{item.texto}</p>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => viewerRef.current?.view(item.vista)}
                    disabled={!ready}
                  >
                    <Icon name="eye" size={20} />
                    {VIEW_LABELS[item.vista]}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel-section" aria-labelledby="curiosidades">
            <h2 id="curiosidades" className="section-title">
              Curiosidades
            </h2>
            <ul className="fact-list">
              {animal.curiosidades.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </section>

          <div className="actions">
            <a className="button button--secondary" href="#/ficha">
              <Icon name="book" />
              Ler a ficha completa
            </a>
            <a className="button button--quiet" href="#/quiz">
              Responder 3 perguntas
            </a>
          </div>
        </div>
      </div>
    </Page>
  )
}
