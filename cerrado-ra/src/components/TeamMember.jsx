import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { asset } from '../lib/assets'
import LoadBoundary from './LoadBoundary'

// O Three.js só é baixado quando um palco 3D aparece na tela.
const ModelViewer = lazy(() => import('./ModelViewer'))

const IDLE = 'Idle'
const DANCE = 'Dance'

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

// Cartão de um integrante da equipe com o avatar 3D (vindo do jogo UnDFight).
// O GLB traz duas animações: Idle (parado) e Dance (a dança da vitória do
// personagem no jogo, adaptada ao esqueleto do avatar).
export default function TeamMember({ name, role, model }) {
  const viewerRef = useRef(null)
  const [status, setStatus] = useState('loading') // loading | ready | error | nowebgl
  const [clips, setClips] = useState([])
  const [playing, setPlaying] = useState(null)

  const handleStatus = useCallback((next) => setStatus(next), [])
  const handleClips = useCallback((names) => {
    setClips(names)
    if (names.includes(IDLE) && !prefersReducedMotion()) {
      viewerRef.current?.playClip(IDLE)
      setPlaying(IDLE)
    }
  }, [])

  const hasDance = status === 'ready' && clips.includes(DANCE)
  const dancing = playing === DANCE

  const toggleDance = () => {
    const viewer = viewerRef.current
    if (!viewer) return
    if (dancing) {
      if (clips.includes(IDLE) && !prefersReducedMotion()) {
        viewer.playClip(IDLE)
        setPlaying(IDLE)
      } else {
        viewer.stopClip()
        setPlaying(null)
      }
    } else {
      viewer.playClip(DANCE)
      setPlaying(DANCE)
    }
  }

  return (
    <li className="team-card">
      <div className="team-card__frame" aria-busy={status === 'loading'}>
        {status !== 'nowebgl' && status !== 'error' && (
          <LoadBoundary onError={() => setStatus('error')}>
            <Suspense fallback={null}>
              <ModelViewer
                ref={viewerRef}
                src={asset(model)}
                framing={1.4}
                label={`Avatar 3D de ${name}. Use as setas para girar e as teclas mais e menos para aproximar.`}
                onStatus={handleStatus}
                onClips={handleClips}
              />
            </Suspense>
          </LoadBoundary>
        )}
        {status === 'loading' && (
          <p className="team-card__overlay" role="status">
            Carregando avatar…
          </p>
        )}
        {(status === 'error' || status === 'nowebgl') && (
          <p className="team-card__overlay" role="alert">
            Não foi possível mostrar o avatar 3D.
          </p>
        )}
      </div>
      <div className="team-card__body">
        <p className="team-card__name">{name}</p>
        <p className="team-card__role">{role}</p>
        {hasDance && (
          <button
            type="button"
            className="button button--quiet team-card__action"
            aria-pressed={dancing}
            onClick={toggleDance}
          >
            {dancing ? 'Parar dança' : 'Dançar'}
          </button>
        )}
      </div>
    </li>
  )
}
