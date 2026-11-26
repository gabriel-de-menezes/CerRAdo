import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import ArInfoSheet from '../components/ArInfoSheet'
import Icon from '../components/Icon'
import LoadBoundary from '../components/LoadBoundary'
import Page, { PageTitle } from '../components/Page'
import { cameraSupport } from '../ar/arLifecycle'
import { AR_MODEL_IDS, AR_TARGETS, RECOGNIZABLE_IDS } from '../lib/arInventory'
import { AR_TARGET_IN_BUILD, verifyArTarget } from '../lib/arTarget'
import { asset } from '../lib/assets'
import { cardFileName, getSpecies, SPECIES } from '../lib/species'

// O motor de RA só é baixado quando a câmera é aberta de fato.
const ArScene = lazy(() => import('../ar/ArScene'))

const PROBLEMS = {
  denied: {
    title: 'A câmera não foi liberada.',
    text: 'Para ver o animal sobre a carta, permita o acesso à câmera nas configurações do navegador (no iPhone: Ajustes > Safari > Câmera) e tente de novo.',
  },
  nocamera: {
    title: 'Nenhuma câmera foi encontrada.',
    text: 'Use um celular ou computador com câmera, ou veja os animais na galeria 3D.',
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
    title: 'O reconhecimento das cartas não carregou.',
    text: 'O arquivo que permite reconhecer as cartas não pôde ser lido. Verifique a conexão e tente de novo.',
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

// modelState: loading | ready | placeholder | error (da carta reconhecida)
function foundText(animal, modelState) {
  const name = animal ? `: ${animal.nomeComum}` : ''
  switch (modelState) {
    case 'loading':
      return `Carta reconhecida${name}. Carregando o modelo 3D…`
    case 'placeholder':
      return `Carta reconhecida${name}. Modelo 3D em preparação; toque em Informações para conhecer o animal.`
    case 'error':
      return `Carta reconhecida${name}. O modelo 3D não carregou; afaste e aponte de novo para tentar outra vez.`
    default:
      return `Carta reconhecida${name}. Arraste para girar; use dois dedos para aproximar.`
  }
}

function statusText(status, animal, modelState) {
  switch (status) {
    case 'camera':
      return 'Abrindo a câmera… Permita o acesso se o navegador pedir.'
    case 'searching':
      return 'Procurando a carta. Deixe a carta inteira e parada na tela.'
    case 'found':
      return foundText(animal, modelState)
    case 'lost':
      return 'A carta saiu da imagem. Aponte a câmera para ela de novo.'
    default:
      return 'Carregando o reconhecimento das cartas…'
  }
}

// Versão curta do estado, para a barra no alto: a frase completa continua
// disponível para leitores de tela.
function shortStatus(status, animal, modelState) {
  switch (status) {
    case 'camera':
      return 'Abrindo a câmera…'
    case 'searching':
      return 'Procurando a carta…'
    case 'found':
      if (modelState === 'loading') return `${animal?.nomeComum || 'Carta'} · carregando…`
      if (modelState === 'placeholder') return `${animal?.nomeComum || 'Carta'} · modelo em preparação`
      if (modelState === 'error') return `${animal?.nomeComum || 'Carta'} · modelo não carregou`
      return animal?.nomeComum || 'Carta reconhecida'
    case 'lost':
      return 'Carta perdida. Aponte de novo.'
    default:
      return 'Carregando…'
  }
}

const SHARE_TEXT = {
  sharing: 'Abrindo o compartilhamento…',
  done: 'Compartilhamento concluído.',
  cancelled: 'Compartilhamento cancelado. A foto continua aqui.',
  error: 'Não foi possível compartilhar. Use Salvar foto.',
}

// Compartilhar arquivos só existe em alguns navegadores (ex.: Safari no
// iPhone, Chrome no Android); sem isso, fica o link de download.
function canShareFile(file) {
  try {
    return (
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    )
  } catch {
    return false
  }
}

export default function Camera({ onModelShown, preferences }) {
  // target: checking | available | missing
  const [target, setTarget] = useState(
    AR_TARGET_IN_BUILD && AR_TARGETS.length > 0 ? 'checking' : 'missing'
  )
  // phase: idle | running | problem
  const [phase, setPhase] = useState('idle')
  const [problem, setProblem] = useState(null)
  const [arStatus, setArStatus] = useState('loading')
  const [recognizedId, setRecognizedId] = useState(null)
  const [modelState, setModelState] = useState(null) // { id, state }
  const [infoOpen, setInfoOpen] = useState(false)
  const [pausedNotice, setPausedNotice] = useState(false)
  const [photo, setPhoto] = useState(null) // { url, id, file, shareable }
  const [photoFailed, setPhotoFailed] = useState(false)
  const [capturing, setCapturing] = useState(false)
  const [share, setShare] = useState('idle') // idle | sharing | done | cancelled | error
  const openButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const infoButtonRef = useRef(null)
  const photoButtonRef = useRef(null)
  const photoSaveRef = useRef(null)
  const controlsRef = useRef(null)
  // Muda a cada abertura/fechamento: resultados assíncronos de outra sessão
  // (foto, compartilhamento) são ignorados.
  const sessionRef = useRef(0)
  const capturingRef = useRef(false)
  const recognized = recognizedId ? getSpecies(recognizedId) : null
  const currentModelState = modelState?.id === recognizedId ? modelState.state : null

  useEffect(() => {
    if (!AR_TARGET_IN_BUILD || AR_TARGETS.length === 0) return undefined
    const controller = new AbortController()
    verifyArTarget(controller.signal)
      .then((result) => setTarget(result))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  // A imagem da foto existe só na memória desta tela; o endereço temporário
  // é revogado ao trocar, descartar, fechar a câmera ou sair da tela.
  useEffect(() => {
    if (!photo) return undefined
    photoSaveRef.current?.focus()
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  // Muda a cada foto nova ou descartada: um compartilhamento antigo que
  // termine depois não altera a mensagem da foto atual.
  const shareRunRef = useRef(0)
  const resetPhoto = useCallback(() => {
    shareRunRef.current += 1
    setPhoto(null)
    setShare('idle')
  }, [])

  // Ao sair da tela, fotos e compartilhamentos ainda pendentes são ignorados
  // (sem criar endereço temporário que nunca seria revogado).
  useEffect(
    () => () => {
      sessionRef.current += 1
      shareRunRef.current += 1
      capturingRef.current = false
    },
    []
  )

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
    sessionRef.current += 1
    capturingRef.current = false
    setCapturing(false)
    setProblem(null)
    setArStatus('loading')
    setRecognizedId(null)
    setModelState(null)
    setInfoOpen(false)
    resetPhoto()
    setPhotoFailed(false)
    setPhase('running')
  }

  const closeCamera = useCallback(() => {
    sessionRef.current += 1
    capturingRef.current = false
    setCapturing(false)
    setInfoOpen(false)
    resetPhoto()
    setPhase('idle')
  }, [resetPhoto])

  // O botão de informações só volta a existir depois que o painel fecha;
  // o foco é devolvido a ele no efeito abaixo.
  const returnFocusRef = useRef(false)
  const closeInfo = useCallback(() => {
    returnFocusRef.current = true
    setInfoOpen(false)
  }, [])

  useEffect(() => {
    if (infoOpen || !returnFocusRef.current) return
    returnFocusRef.current = false
    infoButtonRef.current?.focus()
  }, [infoOpen])

  const openInfo = useCallback(() => setInfoOpen(true), [])

  const discardPhoto = useCallback(() => {
    resetPhoto()
    photoButtonRef.current?.focus()
  }, [resetPhoto])

  const takePhoto = () => {
    const controls = controlsRef.current
    // Um toque por vez: evita duas capturas e duas imagens na memória.
    if (!controls?.capture || capturingRef.current) return
    const session = sessionRef.current
    const id = recognizedId
    capturingRef.current = true
    setCapturing(true)
    setPhotoFailed(false)
    controls
      .capture()
      .then((blob) => {
        // A câmera foi fechada ou reaberta enquanto a imagem era gerada.
        if (sessionRef.current !== session) return
        const name = `cerrado-${id || 'foto'}.jpg`
        const file =
          typeof File === 'function' ? new File([blob], name, { type: 'image/jpeg' }) : null
        shareRunRef.current += 1
        setShare('idle')
        setPhoto({
          url: URL.createObjectURL(blob),
          id,
          name,
          file,
          shareable: Boolean(file) && canShareFile(file),
        })
      })
      .catch(() => {
        if (sessionRef.current === session) setPhotoFailed(true)
      })
      .finally(() => {
        if (sessionRef.current !== session) return
        capturingRef.current = false
        setCapturing(false)
      })
  }

  // Precisa ser chamado direto no toque (ativação do usuário, exigida no iOS).
  const sharePhoto = () => {
    if (!photo?.shareable || share === 'sharing') return
    const run = shareRunRef.current
    setShare('sharing')
    let request
    try {
      request = navigator.share({ files: [photo.file], title: 'CerRAdo' })
    } catch {
      setShare('error')
      return
    }
    Promise.resolve(request).then(
      () => {
        if (shareRunRef.current === run) setShare('done')
      },
      (error) => {
        if (shareRunRef.current !== run) return
        // Cancelar a folha de compartilhamento não é erro: nada mais é aberto.
        setShare(error?.name === 'AbortError' ? 'cancelled' : 'error')
      }
    )
  }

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
      if (photo) discardPhoto()
      else if (infoOpen) closeInfo()
      else closeCamera()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, infoOpen, photo, closeCamera, closeInfo, discardPhoto])

  const wasRunning = useRef(false)
  useEffect(() => {
    if (wasRunning.current && phase === 'idle') openButtonRef.current?.focus()
    wasRunning.current = phase === 'running'
  }, [phase])

  const handleFailed = useCallback(
    (kind) => {
      sessionRef.current += 1
      capturingRef.current = false
      setCapturing(false)
      setInfoOpen(false)
      resetPhoto()
      setProblem(PROBLEMS[kind] ? kind : 'error')
      setPhase('problem')
    },
    [resetPhoto]
  )
  const handleStatus = useCallback((status) => {
    setArStatus(status)
    setPhotoFailed(false)
  }, [])
  // Qualquer carta reconhecida passa a ser a selecionada; o painel aberto
  // troca de animal sem fechar a câmera.
  const handleRecognized = useCallback((id) => setRecognizedId(id), [])
  const handleModelState = useCallback((id, state) => setModelState({ id, state }), [])

  if (phase === 'running') {
    const found = arStatus === 'found'
    return (
      <div className="ar-view" role="region" aria-label="Câmera com realidade aumentada">
        <LoadBoundary onError={() => handleFailed('error')}>
          <Suspense fallback={null}>
            <ArScene
              targets={AR_TARGETS}
              onStatus={handleStatus}
              onFailed={handleFailed}
              onRecognized={handleRecognized}
              onModelState={handleModelState}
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
            className="ar-view__icon"
            onClick={closeCamera}
            aria-label="Fechar câmera"
            title="Fechar câmera"
          >
            <Icon name="close" size={20} />
          </button>
          <p className={`ar-view__status${found ? ' is-found' : ''}`} aria-hidden="true">
            {photoFailed
              ? 'A foto falhou. Tente de novo.'
              : shortStatus(arStatus, recognized, currentModelState)}
          </p>
          <p className="visually-hidden" role="status">
            {photoFailed
              ? 'Não foi possível tirar a foto. Tente de novo.'
              : statusText(arStatus, recognized, currentModelState)}
          </p>
          {recognized && (
            <div className="ar-view__tools">
              <button
                type="button"
                className="ar-view__icon"
                onClick={() => controlsRef.current?.reset()}
                aria-label="Restaurar posição"
                title="Restaurar posição"
              >
                <Icon name="reset" size={20} />
              </button>
              {found && (
                <button
                  ref={photoButtonRef}
                  type="button"
                  className="ar-view__icon"
                  onClick={takePhoto}
                  disabled={capturing}
                  aria-busy={capturing}
                  aria-label={capturing ? 'Gerando foto…' : 'Tirar foto'}
                  title="Tirar foto"
                >
                  <Icon name="camera" size={20} />
                </button>
              )}
            </div>
          )}
        </div>
        {recognized && !infoOpen && !photo && (
          // Ação principal depois do reconhecimento: no rodapé, ao alcance do
          // polegar, com o nome do animal para deixar claro o que será aberto.
          <button
            key={recognized.id}
            ref={infoButtonRef}
            type="button"
            className="ar-view__cta"
            aria-haspopup="dialog"
            onClick={openInfo}
          >
            <span className="ar-view__cta-icon" aria-hidden="true">
              <Icon name="info" size={22} />
            </span>
            <span className="ar-view__cta-text">
              <span className="ar-view__cta-kicker">Saiba mais sobre</span>
              <span className="ar-view__cta-name">{recognized.nomeComum}</span>
            </span>
          </button>
        )}
        {infoOpen && recognized && (
          // A chave recria o painel ao trocar de animal: a leitura em voz do anterior para.
          <ArInfoSheet
            key={recognized.id}
            animal={recognized}
            preferences={preferences}
            modelPending={currentModelState === 'placeholder'}
            onClose={closeInfo}
          />
        )}
        {photo && (
          <section className="ar-photo" role="dialog" aria-modal="false" aria-labelledby="ar-photo-titulo">
            <h2 id="ar-photo-titulo" className="ar-photo__title">
              Sua foto
            </h2>
            <img className="ar-photo__image" src={photo.url} alt="Foto da carta com o modelo 3D" />
            <p className="ar-photo__note">
              A foto fica só neste aparelho até você salvar ou compartilhar.
              {!photo.shareable &&
                ' Se Salvar foto não funcionar, toque e segure a imagem para guardá-la.'}
            </p>
            <div className="actions">
              <a
                ref={photoSaveRef}
                className="button button--primary"
                href={photo.url}
                download={photo.name}
              >
                <Icon name="download" />
                Salvar foto
              </a>
              {photo.shareable && (
                <button
                  type="button"
                  className="button button--light"
                  onClick={sharePhoto}
                  disabled={share === 'sharing'}
                >
                  <Icon name="arrow" />
                  Compartilhar
                </button>
              )}
              <button type="button" className="button button--light" onClick={discardPhoto}>
                Descartar
              </button>
            </div>
            <p className="ar-photo__note" role="status">
              {SHARE_TEXT[share] || ''}
            </p>
          </section>
        )}
      </div>
    )
  }

  const problemInfo = phase === 'problem' ? PROBLEMS[problem] || PROBLEMS.error : null

  return (
    <Page variant="default">
      <div className="camera">
        <header className="screen-head">
          <PageTitle>Câmera</PageTitle>
          <p className="lead">
            Aponte a câmera para uma das cinco cartas do CerRAdo e veja o animal sobre ela. Não é
            preciso escolher o animal antes. Enquanto um modelo 3D está em preparação, a carta é
            reconhecida, aparece uma forma neutra e as informações do animal ficam disponíveis.
          </p>
        </header>

        <section className="camera__status" aria-live="polite">
          {target === 'checking' && <p className="notice">Verificando o reconhecimento das cartas…</p>}

          {target === 'missing' && (
            <div className="notice notice--block">
              <h2 className="notice__title">O reconhecimento das cartas ainda não está disponível.</h2>
              <p>
                Esta versão do CerRAdo ainda não inclui o arquivo que permite à câmera reconhecer as
                cartas. Por isso a câmera não será aberta. Enquanto isso, veja os animais na galeria
                3D.
              </p>
              <div className="actions">
                <a className="button button--primary" href="#/album">
                  <Icon name="cube" />
                  Abrir a galeria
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
                <a className="button button--secondary" href="#/album">
                  Abrir a galeria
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
                className="button button--primary button--large"
                onClick={openCamera}
              >
                <Icon name="camera" />
                Abrir câmera
              </button>
            </div>
          )}
        </section>

        <div className="camera__grid">
          <section aria-labelledby="cartas-titulo">
            <h2 id="cartas-titulo" className="section-title">
              Cartas nesta versão
            </h2>
            <ul className="card-inventory">
              {SPECIES.map((animal) => {
                const ready = RECOGNIZABLE_IDS.has(animal.id)
                let state = 'Reconhecimento em preparação'
                if (ready) {
                  state = AR_MODEL_IDS.has(animal.id)
                    ? 'Reconhecida pela câmera, com modelo 3D'
                    : 'Reconhecida pela câmera; modelo 3D em preparação'
                }
                return (
                  <li key={animal.id} className={ready ? 'is-ready' : undefined}>
                    <span className="card-inventory__name">{animal.nomeComum}</span>
                    <span className="card-inventory__state">{state}</span>
                    {ready && (
                      <a href={asset(animal.carta)} download={cardFileName(animal)}>
                        Baixar a carta
                        <span className="visually-hidden"> de {animal.nomeComum} (PNG)</span>
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
            <p className="camera__more">
              <a href="#/imprimir">Imprimir as cinco cartas</a> ou{' '}
              <a href="#/como-usar">baixar uma a uma</a>.
            </p>
          </section>

          <section aria-labelledby="preparo-titulo">
            <h2 id="preparo-titulo" className="section-title">
              Antes de começar
            </h2>
            <dl className="definition-list">
              <div>
                <dt>Luz</dt>
                <dd>Use um lugar bem iluminado e evite reflexos de lâmpadas sobre a carta.</dd>
              </div>
              <div>
                <dt>Parado</dt>
                <dd>Deixe a carta plana, sem dobras, e mantenha o celular firme com a carta inteira na tela.</dd>
              </div>
              <div>
                <dt>Privacidade</dt>
                <dd>
                  A câmera só liga depois que você toca em Abrir câmera e desliga quando você sai. A
                  imagem é processada no seu aparelho e nada é enviado. Fotos só são tiradas quando
                  você toca em Tirar foto e ficam no aparelho até você escolher salvar ou
                  compartilhar.
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </Page>
  )
}
