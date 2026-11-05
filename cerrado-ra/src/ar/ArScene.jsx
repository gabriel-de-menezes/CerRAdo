import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { loadArTarget } from '../lib/arTarget'
import { arError, classifyArError, withTimeout } from './arLifecycle'
import { setupGestures } from './gestures'
import { fitModelOnCard, MODEL_PIVOT_ROTATION_X } from './pose'
import { SafeMindARThree } from './SafeMindARThree'

const MODEL_TIMEOUT = 45000
const TARGET_TIMEOUT = 20000

function disposeObject(root) {
  root.traverse((object) => {
    if (object.geometry) object.geometry.dispose()
    if (!object.material) return
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (value?.isTexture) value.dispose()
      })
      material.dispose()
    })
  })
}

// Status enviados por onStatus: loading | camera | searching | found | lost
// Falhas enviadas por onFailed: veja classifyArError.
export default function ArScene({
  modelUrl,
  targetIndex = 0,
  onStatus,
  onFailed,
  onModelShown,
  controlsRef,
}) {
  const containerRef = useRef(null)
  const callbacksRef = useRef({})

  // Os callbacks podem mudar a cada render sem reiniciar a câmera.
  useEffect(() => {
    callbacksRef.current = { onStatus, onFailed, onModelShown }
  }, [onStatus, onFailed, onModelShown])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const callbacks = () => callbacksRef.current

    const abort = new AbortController()
    let disposed = false
    let mindar = null
    // O GLB pertence a esta sessão assim que carrega; é descartado uma única vez.
    let model = null
    let gestureControls = null
    let shown = false

    // Encerramento síncrono e idempotente: câmera, rastreamento, modelo e DOM.
    const endSession = () => {
      if (disposed) return
      disposed = true
      abort.abort()
      gestureControls?.cleanup()
      gestureControls = null
      if (controlsRef?.current === controls) controlsRef.current = null
      if (model) {
        model.removeFromParent()
        disposeObject(model)
        model = null
      }
      if (mindar) {
        mindar.dispose()
        disposeObject(mindar.scene)
        mindar = null
      }
      container.replaceChildren()
    }

    // Disponível antes de qualquer operação assíncrona.
    const controls = {
      reset: () => gestureControls?.resetTransform(),
      stop: endSession,
    }
    if (controlsRef) controlsRef.current = controls

    const fail = (error) => {
      if (disposed) return
      const kind = classifyArError(error)
      endSession()
      if (kind !== 'aborted') callbacks().onFailed?.(kind)
    }

    const init = async () => {
      callbacks().onStatus?.('loading')

      // Alvo e modelo são validados antes de pedir a câmera.
      const targetTask = withTimeout(loadArTarget(abort.signal), TARGET_TIMEOUT, 'target').then(
        ({ status, buffer }) => {
          if (status !== 'available') throw arError('target')
          return buffer
        }
      )
      const modelLoad = new GLTFLoader().loadAsync(modelUrl).then((gltf) => {
        // Chegou depois do fim da sessão: descartado na hora.
        if (disposed) disposeObject(gltf.scene)
        else model = gltf.scene
        return gltf
      })
      const modelTask = withTimeout(modelLoad, MODEL_TIMEOUT, 'model')
      modelLoad.catch(() => {})

      let targetBuffer
      try {
        ;[targetBuffer] = await Promise.all([
          targetTask,
          modelTask.catch((error) => {
            throw error?.arKind ? error : arError('model', error)
          }),
        ])
      } catch (error) {
        targetTask.catch(() => {})
        fail(error)
        return
      }
      if (disposed || !model) return

      const bounds = new THREE.Box3().setFromObject(model)
      const fit = fitModelOnCard(bounds)
      if (!fit) {
        fail(arError('model'))
        return
      }

      try {
        // Parâmetros de filtro para reduzir o tremor do modelo sobre a carta.
        mindar = new SafeMindARThree({
          container,
          maxTrack: 1,
          filterMinCF: 0.0001,
          filterBeta: 0.001,
          uiLoading: 'no',
          uiScanning: 'no',
          uiError: 'no',
        })
      } catch {
        fail(arError('webgl'))
        return
      }

      const { renderer, scene, camera } = mindar
      scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6b5a3a, 1.1))
      const keyLight = new THREE.DirectionalLight(0xffffff, 1)
      keyLight.position.set(0, -1, 2)
      scene.add(keyLight)

      // âncora (carta, Z para fora) > conteúdo (gestos) > pivô (Y-up -> +Z) > modelo
      const anchor = mindar.addAnchor(targetIndex)
      const content = new THREE.Group()
      const pivot = new THREE.Group()
      pivot.rotation.x = MODEL_PIVOT_ROTATION_X
      model.scale.multiplyScalar(fit.scale)
      model.position.set(
        model.position.x * fit.scale + fit.position.x,
        model.position.y * fit.scale + fit.position.y,
        model.position.z * fit.scale + fit.position.z
      )
      pivot.add(model)
      content.add(pivot)
      anchor.group.add(content)

      gestureControls = setupGestures(container, content, { axis: 'z' })
      mindar.onError = fail

      anchor.onTargetFound = () => {
        if (disposed) return
        callbacks().onStatus?.('found')
        // Só conta para o álbum com o modelo carregado e a carta reconhecida.
        if (!shown) {
          shown = true
          callbacks().onModelShown?.()
        }
      }
      anchor.onTargetLost = () => {
        if (!disposed) callbacks().onStatus?.('lost')
      }

      callbacks().onStatus?.('camera')
      try {
        await mindar.start(targetBuffer)
      } catch (error) {
        fail(error)
        return
      }
      if (disposed) return
      renderer.setAnimationLoop(() => renderer.render(scene, camera))
      callbacks().onStatus?.('searching')
    }

    init().catch(fail)

    return endSession
  }, [modelUrl, targetIndex, controlsRef])

  return <div ref={containerRef} className="ar-scene" />
}
