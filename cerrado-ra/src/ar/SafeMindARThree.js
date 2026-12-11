import { Matrix4, Quaternion, Vector3 } from 'three'
import { MindARThree } from 'mind-ar/src/image-target/three.js'
import { arError, stopStream, withTimeout } from './arLifecycle'
import { SessionController } from './SessionController'

const PERMISSION_TIMEOUT = 60000 // tempo para a pessoa responder ao pedido de câmera
const VIDEO_TIMEOUT = 15000 // primeiro quadro após a permissão
const PLAY_TIMEOUT = 10000 // início da reprodução do vídeo
const AR_TIMEOUT = 30000 // leitura do alvo + aquecimento do detector

// Mesmas constantes de mind-ar/src/image-target/three.js (1.2.5).
const cssScaleDownMatrix = new Matrix4()
cssScaleDownMatrix.compose(new Vector3(), new Quaternion(), new Vector3(0.001, 0.001, 0.001))
const invisibleMatrix = new Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1)

// Adaptador mínimo do MindARThree 1.2.5 (fonte, sem alterar node_modules):
// - abre a câmera uma única vez, com erros reais e vídeo inline no iOS;
// - inicializa o rastreamento com o .mind já validado, sem executores async,
//   propagando falhas e conferindo o encerramento entre etapas;
// - o controlador (SessionController) é dono dos tensors e do worker da sessão;
// - remove só o listener de resize e o <style> que o construtor original cria;
// - recria o rastreamento quando a imagem da câmera muda de formato (o
//   celular virou): o original fica preso às dimensões do início e tenta
//   compensar girando sempre +90°, o que deixava o modelo esticado e fora
//   do lugar (e de cabeça para baixo, conforme o lado para onde se gira).
//
// Sobre o listener: o construtor faz
//   window.addEventListener('resize', this.resize.bind(this))
// e não guarda a função. Durante a chamada síncrona do construtor (e só nela),
// window.addEventListener é envolvido para anotar os listeners de 'resize',
// repassando tudo ao original, e restaurado logo em seguida no finally.
// No dispose() só essas funções são removidas.
export class SafeMindARThree extends MindARThree {
  constructor(options) {
    const ownResizeListeners = []
    const head = document.head
    const headBefore = head.lastElementChild
    // A UI do MindAR insere um <style> por instância em <head>, antes do WebGLRenderer.
    const insertedStyle = () => {
      const headAfter = head.lastElementChild
      return headAfter !== headBefore && headAfter?.tagName === 'STYLE' ? headAfter : null
    }
    const hadOwnProperty = Object.prototype.hasOwnProperty.call(window, 'addEventListener')
    const original = window.addEventListener
    window.addEventListener = function captureResize(type, listener, listenerOptions) {
      if (this === window && type === 'resize') ownResizeListeners.push([listener, listenerOptions])
      return original.call(this, type, listener, listenerOptions)
    }
    try {
      super(options)
    } catch (error) {
      // Ex.: WebGL indisponível. A instância não chega a quem chamou.
      insertedStyle()?.remove()
      ownResizeListeners.forEach(([listener, opts]) =>
        window.removeEventListener('resize', listener, opts)
      )
      throw error
    } finally {
      if (hadOwnProperty) window.addEventListener = original
      else delete window.addEventListener
    }
    this._ownResizeListeners = ownResizeListeners
    this._ownStyle = insertedStyle()
    this._disposed = false
    this._pendingStream = null
    this._targetBuffer = null
    this._restarting = false
    this._onVideoResize = () => this._restartIfReshaped()
    this.onError = null

    if (typeof ResizeObserver === 'function') {
      this._resizeObserver = new ResizeObserver(() => this.resize())
      this._resizeObserver.observe(this.container)
    }
  }

  // O resize original lê this.controller, que ainda não existe enquanto só a
  // câmera foi aberta; depois do dispose não há mais nada a ajustar.
  //
  // A tela costuma mudar de tamanho (celular virou) antes de o vídeo avisar
  // que mudou de formato; e nem todo navegador avisa. Se o formato já não
  // bate com o do rastreamento, ele é recomeçado aqui mesmo, com o modelo
  // escondido, em vez de desenhar um quadro esticado.
  resize() {
    if (this._disposed || !this.controller || !this.video?.videoWidth) return
    if (!this._restarting && this._reshaped()) {
      this._restartIfReshaped()
      return
    }
    super.resize()
  }

  _reshaped() {
    const { controller, video } = this
    return controller.inputWidth !== video.videoWidth || controller.inputHeight !== video.videoHeight
  }

  // targetBuffer: conteúdo do .mind já baixado e validado.
  // Em qualquer falha, câmera e rastreamento são liberados antes de rejeitar.
  async start(targetBuffer) {
    try {
      await this._startVideo()
      this._throwIfDisposed()
      await withTimeout(this._startAR(targetBuffer), AR_TIMEOUT, 'timeout')
      this._throwIfDisposed()
    } catch (error) {
      const aborted = this._disposed
      this.dispose()
      throw aborted ? arError('aborted') : error
    }
  }

  async _startVideo() {
    if (!window.isSecureContext) throw arError('insecure')
    if (!navigator.mediaDevices?.getUserMedia) throw arError('unsupported')

    const video = document.createElement('video')
    // iOS só reproduz a câmera inline com muted + playsinline (propriedades e atributos).
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.autoplay = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.setAttribute('autoplay', '')
    video.setAttribute('aria-hidden', 'true')
    video.style.position = 'absolute'
    video.style.top = '0px'
    video.style.left = '0px'
    video.style.zIndex = '-2'
    this.video = video
    this.container.appendChild(video)

    const constraints = { audio: false, video: {} }
    if (this.environmentDeviceId) constraints.video.deviceId = { exact: this.environmentDeviceId }
    else constraints.video.facingMode = 'environment'

    const request = navigator.mediaDevices.getUserMedia(constraints)
    // Um fluxo que chegue depois do dispose ou do tempo limite é fechado na hora.
    let abandoned = false
    request.then(
      (stream) => {
        if (this._disposed || abandoned) stopStream(stream)
      },
      () => {}
    )
    let stream
    try {
      stream = await withTimeout(request, PERMISSION_TIMEOUT, 'timeout')
    } catch (error) {
      abandoned = true
      this._throwIfDisposed()
      throw error
    }
    if (this._disposed) {
      stopStream(stream)
      throw arError('aborted')
    }
    this._pendingStream = stream
    video.srcObject = stream

    if (video.readyState < 1 || !video.videoWidth) {
      await withTimeout(
        new Promise((resolve) => video.addEventListener('loadedmetadata', resolve, { once: true })),
        VIDEO_TIMEOUT,
        'timeout'
      )
    }
    this._throwIfDisposed()
    try {
      await withTimeout(Promise.resolve(video.play()), PLAY_TIMEOUT, 'timeout')
    } catch (error) {
      this._throwIfDisposed()
      throw error?.arKind ? error : arError('error', error)
    }
    this._throwIfDisposed()
    video.setAttribute('width', video.videoWidth)
    video.setAttribute('height', video.videoHeight)
    // Dispara quando as dimensões da imagem mudam (ex.: o celular virou).
    video.addEventListener('resize', this._onVideoResize)
  }

  // Equivalente a _startAR de three.js (1.2.5) com o buffer já validado.
  async _startAR(targetBuffer) {
    this._throwIfDisposed()
    this._targetBuffer = targetBuffer
    this._createController()

    // Deixa o navegador processar saída de página/tempo limite antes do aquecimento.
    await new Promise((resolve) => setTimeout(resolve, 0))
    this._throwIfDisposed()

    this._runController()
  }

  // Controlador para as dimensões atuais do vídeo, com os alvos carregados.
  _createController() {
    const video = this.video
    const controller = new SessionController({
      inputWidth: video.videoWidth,
      inputHeight: video.videoHeight,
      filterMinCF: this.filterMinCF,
      filterBeta: this.filterBeta,
      warmupTolerance: this.warmupTolerance,
      missTolerance: this.missTolerance,
      maxTrack: this.maxTrack,
      // Só o controlador atual fala com a cena: um antigo, ainda terminando
      // o último quadro depois de substituído, é ignorado.
      onUpdate: (data) => {
        if (this.controller === controller) this._onControllerUpdate(data)
      },
      onError: (error) => {
        if (!this._disposed && this.controller === controller) this.onError?.(error)
      },
    })
    // A partir daqui o dispose() alcança o controlador e seus recursos.
    this.controller = controller
    this._throwIfDisposed()

    this.resize()

    const { dimensions: imageTargetDimensions } = controller.loadTargets(this._targetBuffer)

    this.postMatrixs = []
    for (let i = 0; i < imageTargetDimensions.length; i++) {
      const position = new Vector3()
      const quaternion = new Quaternion()
      const scale = new Vector3()
      const [markerWidth, markerHeight] = imageTargetDimensions[i]
      position.x = markerWidth / 2
      position.y = markerWidth / 2 + (markerHeight - markerWidth) / 2
      scale.x = markerWidth
      scale.y = markerWidth
      scale.z = markerWidth
      const postMatrix = new Matrix4()
      postMatrix.compose(position, quaternion, scale)
      this.postMatrixs.push(postMatrix)
    }
    return controller
  }

  _runController() {
    const controller = this.controller
    controller.dummyRun(this.video)
    this._throwIfDisposed()
    this.ui.hideLoading()
    this.ui.showScanning()
    controller.processVideo(this.video)
  }

  // O vídeo mudou de formato (o celular virou): esconde o que estava na carta
  // e recomeça o rastreamento nas dimensões novas, sem fechar a câmera.
  _restartIfReshaped() {
    const video = this.video
    const controller = this.controller
    if (this._disposed || this._restarting || !controller || !video?.videoWidth) return
    if (!this._reshaped()) return
    this._restarting = true
    let restarted = false
    try {
      this.anchors.forEach((anchor) => {
        anchor.group.visible = false
        anchor.group.matrix = invisibleMatrix
        if (anchor.visible) {
          anchor.visible = false
          anchor.onTargetLost?.()
        }
      })
      controller.dispose()
      video.setAttribute('width', video.videoWidth)
      video.setAttribute('height', video.videoHeight)
      this._createController()
      this._runController()
      restarted = true
    } catch (error) {
      if (!this._disposed && error?.arKind !== 'aborted') this.onError?.(error)
    } finally {
      this._restarting = false
    }
    // Girou de novo enquanto recomeçava: confere outra vez (só se deu certo,
    // para uma falha não virar uma repetição sem fim).
    if (restarted && !this._disposed && this._reshaped()) this._restartIfReshaped()
  }

  // onUpdate de three.js (1.2.5), sem mudanças.
  _onControllerUpdate(data) {
    if (this._disposed || data.type !== 'updateMatrix') return
    const { targetIndex, worldMatrix } = data

    for (let i = 0; i < this.anchors.length; i++) {
      const anchor = this.anchors[i]
      if (anchor.targetIndex !== targetIndex) continue

      if (anchor.css) {
        anchor.group.children.forEach((obj) => {
          obj.element.style.visibility = worldMatrix === null ? 'hidden' : 'visible'
        })
      } else {
        anchor.group.visible = worldMatrix !== null
      }

      if (worldMatrix !== null) {
        const m = new Matrix4()
        m.elements = [...worldMatrix]
        m.multiply(this.postMatrixs[targetIndex])
        if (anchor.css) m.multiply(cssScaleDownMatrix)
        anchor.group.matrix = m
      } else {
        anchor.group.matrix = invisibleMatrix
      }

      if (anchor.visible && worldMatrix === null) {
        anchor.visible = false
        anchor.onTargetLost?.()
      }

      if (!anchor.visible && worldMatrix !== null) {
        anchor.visible = true
        anchor.onTargetFound?.()
      }

      anchor.onTargetUpdate?.()
    }

    const isAnyVisible = this.anchors.some((anchor) => anchor.visible)
    if (isAnyVisible) this.ui.hideScanning()
    else this.ui.showScanning()
  }

  // stop() original falha se o controlador ou o fluxo ainda não existem.
  stop() {
    this._stopController()
    this._stopVideo()
  }

  // Idempotente e síncrono: pode ser chamado em pagehide/visibilitychange.
  dispose() {
    if (this._disposed) return
    this._disposed = true
    this.onError = null
    this._resizeObserver?.disconnect()
    this._ownResizeListeners.forEach(([listener, options]) =>
      window.removeEventListener('resize', listener, options)
    )
    this._ownResizeListeners = []
    this.renderer.setAnimationLoop(null)
    this.stop()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
    this.cssRenderer.domElement.remove()
    this._ownStyle?.remove()
    this._ownStyle = null
  }

  _stopController() {
    // SessionController.dispose() é idempotente e libera tensors e worker.
    this.controller?.dispose()
  }

  _stopVideo() {
    stopStream(this._pendingStream)
    this._pendingStream = null
    const video = this.video
    if (!video) return
    video.removeEventListener('resize', this._onVideoResize)
    stopStream(video.srcObject)
    video.pause()
    video.srcObject = null
    video.remove()
  }

  _throwIfDisposed() {
    if (this._disposed) throw arError('aborted')
  }
}
