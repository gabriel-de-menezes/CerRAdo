import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import LoadBoundary from '../components/LoadBoundary'
import Page, { PageTitle } from '../components/Page'
import { AR_TARGET_IN_BUILD, verifyArTarget } from '../lib/arTarget'
import { asset } from '../lib/assets'

// O motor de RA só é baixado quando a câmera é aberta de fato.
const ArScene = lazy(() => import('../ar/ArScene'))

const PROBLEMS = {
  denied: {
    title: 'A câmera não foi liberada.',
    text: 'Para ver o lobo sobre a carta, permita o acesso à câmera nas configurações do navegador e tente de novo.',
  },
  nocamera: {
    title: 'Nenhuma câmera foi encontrada.',
    text: 'Use um celular ou computador com câmera, ou explore o lobo-guará em 3D.',
  },
  unsupported: {
    title: 'Este navegador não permite usar a câmera aqui.',
    text: 'A câmera só funciona em páginas seguras (HTTPS) e em navegadores atualizados.',
  },
  model: {
    title: 'O modelo 3D não carregou.',
    text: 'A câmera foi fechada. Verifique a conexão com a internet e tente de novo.',
  },
  error: {
    title: 'A câmera não pôde ser iniciada.',
    text: 'Feche outros aplicativos que estejam usando a câmera e tente de novo.',
  },
}

function cameraProblem(error) {
  if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') return 'denied'
  if (error?.name === 'NotFoundError' || error?.name === 'OverconstrainedError') return 'nocamera'
  return 'error'
}

export default function Camera({ animal, onModelShown }) {
  // target: checking | available | missing
  const [target, setTarget] = useState(AR_TARGET_IN_BUILD ? 'checking' : 'missing')
  // phase: idle | requesting | running | problem
  const [phase, setPhase] = useState('idle')
  const [problem, setProblem] = useState(null)
  const [tracking, setTracking] = useState('starting') // starting | searching | found
  const openButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!AR_TARGET_IN_BUILD) return undefined
    const controller = new AbortController()
    verifyArTarget(controller.signal)
      .then((result) => setTarget(result))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const openCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setProblem('unsupported')
      setPhase('problem')
      return
    }
    setPhase('requesting')
    try {
      // Pede a permissão antes de iniciar o MindAR para distinguir recusa de
      // outras falhas; o fluxo é liberado logo em seguida.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'environment' },
      })
      stream.getTracks().forEach((track) => track.stop())
      if (!mountedRef.current) return
      setTracking('starting')
      setPhase('running')
    } catch (error) {
      if (!mountedRef.current) return
      setProblem(cameraProblem(error))
      setPhase('problem')
    }
  }

  const closeCamera = useCallback(() => {
    setPhase('idle')
  }, [])

  useEffect(() => {
    if (phase === 'running') {
      closeButtonRef.current?.focus()
      const onKey = (event) => {
        if (event.key === 'Escape') closeCamera()
      }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }
    return undefined
  }, [phase, closeCamera])

  const wasRunning = useRef(false)
  useEffect(() => {
    if (wasRunning.current && phase === 'idle') openButtonRef.current?.focus()
    wasRunning.current = phase === 'running'
  }, [phase])

  const handleFailed = useCallback((kind) => {
    setProblem(kind === 'webgl' ? 'unsupported' : kind === 'model' ? 'model' : 'error')
    setPhase('problem')
  }, [])
  const handleStarted = useCallback(() => setTracking('searching'), [])
  const handleFound = useCallback(() => setTracking('found'), [])
  const handleLost = useCallback(() => setTracking('searching'), [])

  if (phase === 'running') {
    return (
      <div className="ar-view" role="region" aria-label="Câmera com realidade aumentada">
        <LoadBoundary onError={() => handleFailed('error')}>
          <Suspense fallback={null}>
            <ArScene
              modelUrl={asset(animal.modelo)}
              targetIndex={animal.targetIndex}
              onStarted={handleStarted}
              onFailed={handleFailed}
              onTargetFound={handleFound}
              onTargetLost={handleLost}
              onModelShown={onModelShown}
            />
          </Suspense>
        </LoadBoundary>
        <div className="ar-view__bar">
          <button
            ref={closeButtonRef}
            type="button"
            className="button button--light"
            onClick={closeCamera}
          >
            <Icon name="close" />
            Fechar câmera
          </button>
          <p className="ar-view__status" role="status">
            {tracking === 'starting' && 'Iniciando a câmera…'}
            {tracking === 'searching' && 'Aponte para a carta do lobo-guará.'}
            {tracking === 'found' && 'Carta reconhecida.'}
          </p>
        </div>
      </div>
    )
  }

  const problemInfo = phase === 'problem' ? PROBLEMS[problem] || PROBLEMS.error : null

  return (
    <Page back={{ href: '#/', label: 'Início' }} variant="default">
      <div className="camera">
        <header className="screen-head">
          <PageTitle>Ver com a câmera</PageTitle>
          <p className="lead">
            Aponte a câmera do celular para a carta impressa do lobo-guará e veja o modelo 3D
            aparecer sobre ela.
          </p>
        </header>

        <section className="camera__status" aria-live="polite">
          {target === 'checking' && <p className="notice">Verificando o reconhecimento da carta…</p>}

          {target === 'missing' && (
            <div className="notice notice--block">
              <h2 className="notice__title">O reconhecimento da carta ainda não está disponível.</h2>
              <p>
                Esta versão do CerRAdo ainda não inclui o arquivo que permite à câmera reconhecer a
                carta. Por isso a câmera não será aberta. Enquanto isso, você pode ver o mesmo
                modelo 3D na tela.
              </p>
              <div className="actions">
                <a className="button button--primary" href="#/explorar">
                  <Icon name="cube" />
                  Explorar em 3D
                </a>
              </div>
            </div>
          )}

          {target === 'available' && problemInfo && (
            <div className="notice notice--block notice--problem" role="alert">
              <h2 className="notice__title">{problemInfo.title}</h2>
              <p>{problemInfo.text}</p>
              <div className="actions">
                <button
                  ref={openButtonRef}
                  type="button"
                  className="button button--primary"
                  onClick={openCamera}
                >
                  <Icon name="refresh" />
                  Tentar de novo
                </button>
                <a className="button button--secondary" href="#/explorar">
                  Explorar em 3D
                </a>
              </div>
            </div>
          )}

          {target === 'available' && !problemInfo && (
            <div className="actions">
              <button
                ref={openButtonRef}
                type="button"
                className="button button--primary"
                onClick={openCamera}
                disabled={phase === 'requesting'}
              >
                <Icon name="camera" />
                {phase === 'requesting' ? 'Aguardando permissão…' : 'Abrir câmera'}
              </button>
              <a className="button button--quiet" href="#/explorar">
                Explorar em 3D
              </a>
            </div>
          )}
        </section>

        <div className="camera__grid">
          <section className="camera__card" aria-labelledby="carta-titulo">
            <h2 id="carta-titulo" className="section-title">
              A carta
            </h2>
            <img
              className="card-image"
              src={asset(animal.carta)}
              alt={`Carta do ${animal.nomeComum}: ilustração low poly com o nome comum e o nome científico ${animal.nomeCientifico}.`}
              width="1000"
              height="1400"
              loading="lazy"
              decoding="async"
            />
            <p>Imprima em papel comum, nos tamanhos A6 ou A5, ou abra a imagem em outra tela.</p>
            <a
              className="button button--secondary"
              href={asset(animal.carta)}
              download="carta-lobo-guara.png"
            >
              <Icon name="download" />
              Baixar a carta (PNG)
            </a>
          </section>

          <section aria-labelledby="preparo-titulo">
            <h2 id="preparo-titulo" className="section-title">
              Antes de começar
            </h2>
            <dl className="definition-list">
              <div>
                <dt>Iluminação</dt>
                <dd>Use um lugar bem iluminado e evite reflexos de lâmpadas sobre a carta.</dd>
              </div>
              <div>
                <dt>Enquadramento</dt>
                <dd>Mantenha a carta inteira na tela, parada e sem dobras.</dd>
              </div>
              <div>
                <dt>Privacidade</dt>
                <dd>
                  A câmera só liga depois que você tocar em Abrir câmera e desliga quando você sai.
                  A imagem é processada no seu aparelho: nada é gravado ou enviado.
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </Page>
  )
}
