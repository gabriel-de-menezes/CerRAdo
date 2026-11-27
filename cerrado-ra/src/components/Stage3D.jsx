import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { modelUrl } from '../lib/resources'
import Icon from './Icon'
import LoadBoundary from './LoadBoundary'

// O Three.js só é baixado quando um palco 3D aparece na tela.
const ModelViewer = lazy(() => import('./ModelViewer'))

// Palco 3D do animal (galeria e lição): modelo, estados de carregamento e
// erro, barra de giro/zoom e animações do GLB. O controle imperativo do
// modelo (view, rotate, zoom, reset) fica em viewerRef, de quem usa o palco.
// onReady(boolean) avisa quando o modelo pode ser controlado.
export default function Stage3D({
  animal,
  autoRotate,
  viewerRef,
  onReady,
  hint = true,
  fallbackHref,
  className,
}) {
  const src = modelUrl(animal)
  const hasModel = Boolean(src)
  const name = animal.nomeComum
  const [status, setStatus] = useState('loading') // loading | ready | error | nowebgl
  const [progress, setProgress] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [clips, setClips] = useState([])
  const [playing, setPlaying] = useState(null)
  const handleStatus = useCallback((next) => setStatus(next), [])
  const handleProgress = useCallback((value) => setProgress(value), [])
  const handleClips = useCallback((names) => setClips(names), [])
  const ready = status === 'ready'

  useEffect(() => {
    onReady?.(ready)
  }, [ready, onReady])

  const retry = () => {
    setStatus('loading')
    setProgress(null)
    setClips([])
    setPlaying(null)
    setAttempt((value) => value + 1)
  }

  const toggleClip = (clip) => {
    if (playing === clip) {
      viewerRef.current?.stopClip()
      setPlaying(null)
    } else {
      viewerRef.current?.playClip(clip)
      setPlaying(clip)
    }
  }

  return (
    <section className={className ? `viewer ${className}` : 'viewer'} aria-label="Visualizador 3D">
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
                    : `Forma neutra no lugar de ${name}, que ainda não tem modelo 3D. Use as setas para girar e as teclas mais e menos para aproximar.`
                }
                autoRotate={autoRotate}
                onStatus={handleStatus}
                onProgress={handleProgress}
                onClips={handleClips}
              />
            </Suspense>
          </LoadBoundary>
        )}

        {!hasModel && ready && (
          <p className="viewer__label">Ainda sem modelo 3D</p>
        )}

        {status === 'loading' && (
          <div className="viewer__overlay" role="status">
            <p>
              Trazendo o animal
              {progress != null && ` (${Math.round(progress * 100)}%)`}
            </p>
            <div className="meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${progress ?? 0.05})` }} />
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="viewer__overlay" role="alert">
            <p className="viewer__overlay-title">Ops, o animal não carregou.</p>
            <p>Confira a internet e tente de novo.</p>
            <button type="button" className="button button--primary" onClick={retry}>
              <Icon name="refresh" />
              Tentar de novo
            </button>
          </div>
        )}

        {status === 'nowebgl' && (
          <div className="viewer__overlay" role="alert">
            <p className="viewer__overlay-title">Este navegador não mostra 3D.</p>
            <p>Tente em outro navegador ou leia a ficha.</p>
            <div className="actions actions--center">
              <button type="button" className="button button--secondary" onClick={retry}>
                <Icon name="refresh" />
                Tentar de novo
              </button>
              {fallbackHref && (
                <a className="button button--quiet" href={fallbackHref}>
                  Ler a ficha
                </a>
              )}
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
          Centralizar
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

      {hint && (
        <p className="viewer__hint">
          Arraste para girar e use dois dedos (ou a rodinha do mouse) para chegar perto.
        </p>
      )}
    </section>
  )
}
