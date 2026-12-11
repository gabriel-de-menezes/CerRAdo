import * as tf from '@tensorflow/tfjs'
import { Controller } from 'mind-ar/src/image-target/controller.js'
import { OneEuroFilter } from 'mind-ar/src/libs/one-euro-filter.js'
import { arError } from './arLifecycle'

const isAborted = (error) => error?.arKind === 'aborted'

// Lente da câmera. O MindAR supõe 45° no eixo vertical da imagem, seja ele
// o lado maior (celular em pé) ou o menor (deitado): a "lente" muda quando o
// aparelho gira, e em pé fica bem mais fechada que a dos celulares. O que está
// no plano da carta sai certo de qualquer jeito, mas o animal, que fica em pé
// sobre ela, sai esticado ou deslocado. Aqui a lente é a mesma nas duas
// orientações: ~64° no lado maior, como a câmera principal dos celulares
// (equivalente a ~26 mm) e as webcams comuns.
const CAMERA_FOV_LONG_SIDE = (64 * Math.PI) / 180
const NEAR = 10
const FAR = 100000

function disposeTensor(tensor) {
  if (tensor && !tensor.isDisposed) tensor.dispose()
}

// Controller do MindAR 1.2.5 com dono explícito dos recursos da sessão.
// O algoritmo (detecção, matching no worker, tracking, OneEuroFilter,
// warmup/miss e matrizes) é o original; mudam só:
// - esperas do worker sem executor async, rejeitadas no encerramento ou em erro;
// - laço de vídeo que confere o encerramento após cada await e sempre libera
//   o quadro (inputT);
// - dispose() idempotente que libera os tensors mantidos por esta sessão
//   (detector, tracker e o TensorInfo do InputLoader) sem tocar no backend global.
export class SessionController extends Controller {
  constructor({ onError = null, ...options }) {
    super(options)
    // InputLoader criou tempPixelHandle neste backend, no construtor acima.
    this._backend = tf.backend()
    this._disposed = false
    this._released = false
    this._inFrame = false
    this._waits = new Set()
    this.onError = onError
    this._useCameraLens()
    this.worker.onerror = (event) => {
      event.preventDefault?.()
      this._rejectWaits(arError('error', event))
    }
  }

  // Refaz a matriz da câmera com a lente fixa. Precisa vir antes de
  // loadTargets: o rastreador e o worker recebem a projeção ali.
  _useCameraLens() {
    const width = this.inputWidth
    const height = this.inputHeight
    const f = Math.max(width, height) / 2 / Math.tan(CAMERA_FOV_LONG_SIDE / 2)
    this.projectionTransform = [
      [f, 0, width / 2],
      [0, f, height / 2],
      [0, 0, 1],
    ]
    this.projectionMatrix = this._glProjectionMatrix({
      projectionTransform: this.projectionTransform,
      width,
      height,
      near: NEAR,
      far: FAR,
    })
  }

  // Versão síncrona de addImageTargets: recebe o .mind já baixado e validado.
  loadTargets(buffer) {
    this._throwIfDisposed()
    return this.addImageTargetsFromBuffer(buffer)
  }

  // Aquecimento da GPU: igual ao original, mas libera o quadro mesmo com erro.
  dummyRun(input) {
    this._throwIfDisposed()
    const inputT = this.inputLoader.loadInput(input)
    try {
      this.cropDetector.detect(inputT)
      this.tracker.dummyRun(inputT)
    } finally {
      inputT.dispose()
    }
  }

  processVideo(input) {
    if (this.processingVideo || this._disposed) return
    this.processingVideo = true

    this.trackingStates = []
    for (let i = 0; i < this.markerDimensions.length; i++) {
      this.trackingStates.push({
        showing: false,
        isTracking: false,
        currentModelViewTransform: null,
        trackCount: 0,
        trackMiss: 0,
        filter: new OneEuroFilter({ minCutOff: this.filterMinCF, beta: this.filterBeta }),
      })
    }

    this._processLoop(input).catch((error) => {
      this.processingVideo = false
      if (!isAborted(error) && !this._disposed) this.onError?.(error)
    })
  }

  async _processLoop(input) {
    while (this.processingVideo && !this._disposed) {
      const inputT = this.inputLoader.loadInput(input)
      this._inFrame = true
      try {
        await this._processFrame(input, inputT)
      } finally {
        inputT.dispose()
        this._inFrame = false
        // Encerrado durante o quadro: os tensors da sessão saem só agora.
        if (this._disposed) this._releaseTensors()
      }
      this.onUpdate && this.onUpdate({ type: 'processDone' })
      await tf.nextFrame()
    }
  }

  // Corpo do laço de controller.js (1.2.5), sem mudanças de cálculo.
  async _processFrame(input, inputT) {
    const nTracking = this.trackingStates.reduce((acc, s) => acc + (s.isTracking ? 1 : 0), 0)

    // detect and match only if less then maxTrack
    if (nTracking < this.maxTrack) {
      const matchingIndexes = []
      for (let i = 0; i < this.trackingStates.length; i++) {
        const trackingState = this.trackingStates[i]
        if (trackingState.isTracking === true) continue
        if (this.interestedTargetIndex !== -1 && this.interestedTargetIndex !== i) continue
        matchingIndexes.push(i)
      }

      const { targetIndex: matchedTargetIndex, modelViewTransform } = await this._detectAndMatch(
        inputT,
        matchingIndexes
      )
      this._throwIfStopped()

      if (matchedTargetIndex !== -1) {
        this.trackingStates[matchedTargetIndex].isTracking = true
        this.trackingStates[matchedTargetIndex].currentModelViewTransform = modelViewTransform
      }
    }

    // tracking update
    for (let i = 0; i < this.trackingStates.length; i++) {
      const trackingState = this.trackingStates[i]

      if (trackingState.isTracking) {
        const modelViewTransform = await this._trackAndUpdate(
          inputT,
          trackingState.currentModelViewTransform,
          i
        )
        this._throwIfStopped()
        if (modelViewTransform === null) {
          trackingState.isTracking = false
        } else {
          trackingState.currentModelViewTransform = modelViewTransform
        }
      }

      // if not showing, then show it once it reaches warmup number of frames
      if (!trackingState.showing) {
        if (trackingState.isTracking) {
          trackingState.trackMiss = 0
          trackingState.trackCount += 1
          if (trackingState.trackCount > this.warmupTolerance) {
            trackingState.showing = true
            trackingState.trackingMatrix = null
            trackingState.filter.reset()
          }
        }
      }

      // if showing, then count miss, and hide it when reaches tolerance
      if (trackingState.showing) {
        if (!trackingState.isTracking) {
          trackingState.trackCount = 0
          trackingState.trackMiss += 1

          if (trackingState.trackMiss > this.missTolerance) {
            trackingState.showing = false
            trackingState.trackingMatrix = null
            this.onUpdate && this.onUpdate({ type: 'updateMatrix', targetIndex: i, worldMatrix: null })
          }
        } else {
          trackingState.trackMiss = 0
        }
      }

      // if showing, then call onUpdate, with world matrix
      if (trackingState.showing) {
        const worldMatrix = this._glModelViewMatrix(trackingState.currentModelViewTransform, i)
        trackingState.trackingMatrix = trackingState.filter.filter(Date.now(), worldMatrix)

        let clone = []
        for (let j = 0; j < trackingState.trackingMatrix.length; j++) {
          clone[j] = trackingState.trackingMatrix[j]
        }

        const isInputRotated = input.width === this.inputHeight && input.height === this.inputWidth
        if (isInputRotated) {
          clone = this.getRotatedZ90Matrix(clone)
        }

        this.onUpdate && this.onUpdate({ type: 'updateMatrix', targetIndex: i, worldMatrix: clone })
      }
    }
  }

  _workerMatch(featurePoints, targetIndexes) {
    return this._waitWorker(
      'workerMatchDone',
      { type: 'match', featurePoints, targetIndexes },
      (data) => ({
        targetIndex: data.targetIndex,
        modelViewTransform: data.modelViewTransform,
        debugExtra: data.debugExtra,
      })
    )
  }

  _workerTrackUpdate(modelViewTransform, trackingFeatures) {
    const { worldCoords, screenCoords } = trackingFeatures
    return this._waitWorker(
      'workerTrackDone',
      { type: 'trackUpdate', modelViewTransform, worldCoords, screenCoords },
      (data) => data.modelViewTransform
    )
  }

  _waitWorker(doneKey, message, pick) {
    return new Promise((resolve, reject) => {
      if (this._disposed) {
        reject(arError('aborted'))
        return
      }
      const wait = { reject }
      this._waits.add(wait)
      this[doneKey] = (data) => {
        this[doneKey] = null
        this._waits.delete(wait)
        resolve(pick(data))
      }
      try {
        this.worker.postMessage(message)
      } catch (error) {
        this[doneKey] = null
        this._waits.delete(wait)
        reject(error)
      }
    })
  }

  _rejectWaits(error) {
    const waits = [...this._waits]
    this._waits.clear()
    this.workerMatchDone = null
    this.workerTrackDone = null
    waits.forEach((wait) => wait.reject(error))
  }

  dispose() {
    if (this._disposed) return
    this._disposed = true
    this.processingVideo = false
    // Libera quem espera o worker antes de encerrá-lo.
    this._rejectWaits(arError('aborted'))
    const worker = this.worker
    worker.onmessage = null
    worker.onerror = null
    try {
      worker.postMessage({ type: 'dispose' })
    } catch {
      // worker já encerrado
    }
    worker.terminate()
    // Com um quadro em andamento, a liberação acontece no fim dele.
    if (!this._inFrame) this._releaseTensors()
  }

  _releaseTensors() {
    if (this._released) return
    this._released = true
    const tracker = this.tracker
    if (tracker) {
      ;[tracker.featurePointsListT, tracker.imagePixelsListT, tracker.imagePropertiesListT].forEach(
        (list) => list?.forEach(disposeTensor)
      )
      tracker.featurePointsListT = []
      tracker.imagePixelsListT = []
      tracker.imagePropertiesListT = []
    }
    const detector = this.cropDetector?.detector
    if (detector) {
      Object.values(detector.tensorCaches).forEach((cache) =>
        Object.values(cache).forEach(disposeTensor)
      )
      detector.tensorCaches = {}
    }
    const handle = this.inputLoader?.tempPixelHandle
    if (handle) {
      // TensorInfo cru: só o backend que o criou sabe liberá-lo.
      this._backend.disposeData(handle.dataId)
      this.inputLoader.tempPixelHandle = null
    }
  }

  _throwIfDisposed() {
    if (this._disposed) throw arError('aborted')
  }

  _throwIfStopped() {
    if (this._disposed || !this.processingVideo) throw arError('aborted')
  }
}
