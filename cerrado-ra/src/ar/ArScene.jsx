import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js'
import { AR_TARGET_URL } from '../lib/arTarget'
import { setupGestures } from './gestures'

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

// Encerra o MindAR mesmo que a inicialização tenha parado no meio do caminho.
function stopMindAR(mindar) {
  try {
    mindar.stop()
  } catch {
    // stop() falha se o controlador ainda não existir
  }
  mindar.video?.srcObject?.getTracks?.().forEach((track) => track.stop())
  mindar.video?.remove()
}

export default function ArScene({
  modelUrl,
  targetIndex = 0,
  onStarted,
  onFailed,
  onTargetFound,
  onTargetLost,
  onModelShown,
}) {
  const containerRef = useRef(null)
  const callbacksRef = useRef({})

  useEffect(() => {
    callbacksRef.current = { onStarted, onFailed, onTargetFound, onTargetLost, onModelShown }
  }, [onStarted, onFailed, onTargetFound, onTargetLost, onModelShown])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const callbacks = () => callbacksRef.current

    let disposed = false
    let mindar = null
    let gestureControls = null
    let modelLoaded = false
    let targetVisible = false

    const init = async () => {
      try {
        // Parâmetros de filtro para reduzir o tremor do modelo sobre a carta.
        mindar = new MindARThree({
          container,
          imageTargetSrc: AR_TARGET_URL,
          filterMinCF: 0.0001,
          filterBeta: 0.001,
          uiLoading: 'no',
          uiScanning: 'no',
          uiError: 'no',
        })
      } catch {
        callbacks().onFailed?.('webgl')
        return
      }

      const { renderer, scene, camera } = mindar
      scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6b5a3a, 1.1))
      const keyLight = new THREE.DirectionalLight(0xffffff, 1)
      keyLight.position.set(0, 2, 2)
      scene.add(keyLight)

      const anchor = mindar.addAnchor(targetIndex)
      const content = new THREE.Group()
      anchor.group.add(content)
      gestureControls = setupGestures(container, content)

      new GLTFLoader().load(
        modelUrl,
        (gltf) => {
          const model = gltf.scene
          if (disposed) {
            disposeObject(model)
            return
          }
          // Ajusta o modelo para caber na largura da carta (1 unidade no MindAR).
          const bounds = new THREE.Box3().setFromObject(model)
          const size = bounds.getSize(new THREE.Vector3())
          const center = bounds.getCenter(new THREE.Vector3())
          const largest = Math.max(size.x, size.y, size.z)
          if (!Number.isFinite(largest) || largest <= 0) {
            disposeObject(model)
            callbacks().onFailed?.('model')
            return
          }
          const scale = 0.9 / largest
          model.scale.setScalar(scale)
          model.position.copy(center).multiplyScalar(-scale)
          content.add(model)
          modelLoaded = true
          if (targetVisible) callbacks().onModelShown?.()
        },
        undefined,
        () => {
          if (!disposed) callbacks().onFailed?.('model')
        }
      )

      anchor.onTargetFound = () => {
        targetVisible = true
        callbacks().onTargetFound?.()
        if (modelLoaded) callbacks().onModelShown?.()
      }
      anchor.onTargetLost = () => {
        targetVisible = false
        callbacks().onTargetLost?.()
      }

      try {
        await mindar.start()
      } catch {
        if (!disposed) callbacks().onFailed?.('camera')
        return
      }
      if (disposed) {
        stopMindAR(mindar)
        return
      }
      renderer.setAnimationLoop(() => renderer.render(scene, camera))
      callbacks().onStarted?.()
    }

    init()

    return () => {
      disposed = true
      gestureControls?.cleanup()
      if (!mindar) return
      mindar.renderer.setAnimationLoop(null)
      stopMindAR(mindar)
      disposeObject(mindar.scene)
      mindar.renderer.dispose()
      container.replaceChildren()
    }
  }, [modelUrl, targetIndex])

  return <div ref={containerRef} className="ar-scene" />
}
