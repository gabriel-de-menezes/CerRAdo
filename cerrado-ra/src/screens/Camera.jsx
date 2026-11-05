import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import ArInfoSheet from '../components/ArInfoSheet'
import Icon from '../components/Icon'
import LoadBoundary from '../components/LoadBoundary'
import Page, { PageTitle } from '../components/Page'
import { cameraSupport } from '../ar/arLifecycle'
import { AR_TARGET_IN_BUILD, verifyArTarget } from '../lib/arTarget'
import { asset } from '../lib/assets'

// O motor de RA só é baixado quando a câmera é aberta de fato.
const ArScene = lazy(() => import('../ar/ArScene'))

const PROBLEMS = {
  denied: {
    title: 'A câmera não foi liberada.',
    text: 'Para ver o lobo sobre a carta, permita o acesso à câmera nas configurações do navegador (no iPhone: Ajustes > Safari > Câmera) e tente de novo.',
  },
  nocamera: {
    title: 'Nenhuma câmera foi encontrada.',
    text: 'Use um celular ou computador com câmera, ou explore o lobo-guará em 3D.',
  },
  inuse: {
    title: 'A câmera está ocupada.',
    text: 'Feche outros aplicativos ou abas que estejam usando a câmera e tente de novo.',
  },
  insecure: {
    title: 'A câmera só abre em uma página segura (HTTPS).',
    text: 'Abra o CerRAdo por um endereço https:// confiável. No celular, um endereço http:// da rede local não libera a câmera.',
  },
  unsupported: {
    title: 'Este navegador não permite usar a câmera aqui.',
    text: 'Atualize o navegador ou use o Chrome no Android ou o Safari no iPhone.',
  },
  webgl: {
    title: 'Este aparelho não conseguiu desenhar o modelo 3D.',
    text: 'O navegador não ofereceu WebGL. Atualize o navegador ou tente em outro aparelho.',
  },
  target: {
    title: 'O reconhecimento da carta não carregou.',
    text: 'O arquivo que permite reconhecer a carta não pôde ser lido. Verifique a conexão e tente de novo.',
  },
  model: {
    title: 'O modelo 3D não carregou.',
    text: 'A câmera não foi aberta. Verifique a conexão com a internet e tente de novo.',
  },
  timeout: {
    title: 'A câmera demorou demais para iniciar.',
    text: 'A câmera foi fechada. Confira se o acesso foi permitido e tente de novo.',
  },
  error: {
    title: 'A câmera não pôde ser iniciada.',
    text: 'Feche outros aplicativos que estejam usando a câmera e tente de novo.',
  },
}

const STATUS = {
  loading: 'Carregando o modelo e a carta…',
  camera: 'Abrindo a câmera… Permita o acesso se o navegador pedir.',
  searching: 'Procurando a carta: aponte a câmera para a carta do lobo-guará.',
  found: 'Carta reconhecida. Arraste para girar; use dois dedos para aproximar.',
  lost: 'A carta saiu da imagem. Aponte a câmera para ela de novo.',
}

export default function Camera({ animal, onModelShown }) {
  // target: checking | available | missing
  const [target, setTarget] = useState(AR_TARGET_IN_BUILD ? 'checking' : 'missing')
  // phase: idle | running | problem
  const [phase, setPhase] = useState('idle')
  const [problem, setProblem] = useState(null)
  const [arStatus, setArStatus] = useState('loading')
  const [recognized, setRecognized] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [pausedNotice, setPausedNotice] = useState(false)
  const openButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const infoButtonRef = useRef(null)
  const controlsRef = useRef(null)

  useEffect(() => {
    if (!AR_TARGET_IN_BUILD) return undefined
    const controller = new AbortController()
    verifyArTarget(controller.signal)
      .then((result) => setTarget(result))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  // A câmera só é pedida aqui, depois do toque em "Abrir câmera"; o pedido
  // único acontece dentro da ArScene (MindAR), sem abrir e fechar antes.
  const openCamera = () => {
    const support = cameraSupport({
      isSecureContext: window.isSecureContext,
      mediaDevices: navigator.mediaDevices,
    })
    setPausedNotice(false)
    if (support !== 'ok') {
      setProblem(support)
      setPhase('problem')
      return
    }
    setProblem(null)
    setArStatus('loading')
    setRecognized(false)
    setInfoOpen(false)
    setPhase('running')
  }

  const closeCamera = useCallback(() => {
    setInfoOpen(false)
    setPhase('idle')
  }, [])

  const closeInfo = useCallback(() => {
    setInfoOpen(false)
    infoButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (phase !== 'running') return undefined
    closeButtonRef.current?.focus()
    // Ao trocar de aba, bloquear a tela ou sair da página, a câmera é liberada;
    // para voltar, a pessoa toca de novo em "Abrir câmera". Câmera e
    // processamento param aqui mesmo, sem esperar o React desmontar a cena.
    const pause = () => {
      controlsRef.current?.stop()
      setPausedNotice(true)
      closeCamera()
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pause()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', pause)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', pause)
    }
  }, [phase, closeCamera])

  useEffect(() => {
    if (phase !== 'running') return undefined
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      if (infoOpen) closeInfo()
      else closeCamera()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, infoOpen, closeCamera, closeInfo])

  const wasRunning = useRef(false)
  useEffect(() => {
    if (wasRunning.current && phase === 'idle') openButtonRef.current?.focus()
    wasRunning.current = phase === 'running'
  }, [phase])

  const handleFailed = useCallback((kind) => {
    setInfoOpen(false)
    setProblem(PROBLEMS[kind] ? kind : 'error')
    setPhase('problem')
  }, [])
  const handleStatus = useCallback((status) => {
    setArStatus(status)
    if (status === 'found') setRecognized(true)
  }, [])

  if (phase === 'running') {
    return (
      <div className="ar-view" role="region" aria-label="Câmera com realidade aumentada">
        <LoadBoundary onError={() => handleFailed('error')}>
          <Suspense fallback={null}>
            <ArScene
              modelUrl={asset(animal.modelo)}
              targetIndex={animal.targetIndex}
              onStatus={handleStatus}
              onFailed={handleFailed}
              onModelShown={onModelShown}
              controlsRef={controlsRef}
            />
          </Suspense>
        </LoadBoundary>
        {(arStatus === 'searching' || arStatus === 'lost') && (
          <div className="ar-view__guide" aria-hidden="true" />
        )}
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
            {STATUS[arStatus]}
          </p>
          <div className="ar-view__tools">
            {recognized && (
              <button
                type="button"
                className="button button--light"
                onClick={() => controlsRef.current?.reset()}
              >
                <Icon name="reset" />
                Restaurar posição
              </button>
            )}
            <button
              ref={infoButtonRef}
              type="button"
              className="button button--light"
              aria-expanded={infoOpen}
              aria-controls={infoOpen ? 'ar-sheet' : undefined}
              onClick={() => (infoOpen ? closeInfo() : setInfoOpen(true))}
            >
              <Icon name="info" />
              Informações
            </button>
          </div>
        </div>
        {infoOpen && <ArInfoSheet animal={animal} onClose={closeInfo} />}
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
                <a className="button button--quiet" href="#/">
                  Voltar ao início
                </a>
              </div>
            </div>
          )}

          {target === 'available' && !problemInfo && pausedNotice && (
            <p className="notice">
              A câmera foi desligada porque você saiu da página. Toque em Abrir câmera para
              continuar.
            </p>
          )}

          {target === 'available' && !problemInfo && (
            <div className="actions">
              <button
                ref={openButtonRef}
                type="button"
                className="button button--primary"
                onClick={openCamera}
              >
                <Icon name="camera" />
                Abrir câmera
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
