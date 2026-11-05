import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import Icon from '../components/Icon'
import { loadArTarget } from '../lib/arTarget'
import { arError, classifyArError, withTimeout } from './arLifecycle'
import { setupGestures } from './gestures'
import { createPlaceholderKit } from './placeholder'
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

// Desenha, numa imagem, o quadro atual da câmera e a cena 3D por cima, nas
// mesmas posições em que aparecem na tela. Tudo fica no aparelho.
function captureFrame(container, video, renderer, scene, camera) {
  const box = container.getBoundingClientRect()
  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
    return Promise.reject(new Error('capture'))
  }
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const width = Math.round(box.width * ratio)
  const height = Math.round(box.height * ratio)
  if (width <= 0 || height <= 0) return Promise.reject(new Error('capture'))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return Promise.reject(new Error('capture'))
  context.scale(ratio, ratio)
  const draw = (element) => {
    const rect = element.getBoundingClientRect()
    context.drawImage(element, rect.left - box.left, rect.top - box.top, rect.width, rect.height)
  }
  try {
    draw(video)
    // O buffer do WebGL só é garantido logo após desenhar, na mesma tarefa.
    renderer.render(scene, camera)
    draw(renderer.domElement)
  } catch (error) {
    return Promise.reject(error)
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('capture'))), 'image/jpeg', 0.9)
  })
}

// targets: [{ index, id, modelUrl | null, hotspot | null }] — todas as cartas
// compiladas no .mind; lista estável (a cena reinicia se ela mudar).
// Status enviados por onStatus: loading | camera | searching | found | lost
// onRecognized(id): carta reconhecida (qualquer uma das compiladas).
// onModelState(id, estado): loading | ready | placeholder | error, só para a
//   carta atual e visível.
// onModelShown(id): o GLB real carregou e a carta está visível (álbum).
//   A forma neutra nunca conta.
// onHotspot(id): toque no ponto de destaque projetado sobre o modelo.
// Falhas da sessão enviadas por onFailed: veja classifyArError. Falha no
// modelo não fecha a câmera: vira onModelState('error') e é tentada de novo
// quando a carta voltar a ser reconhecida.
export default function ArScene({
  targets,
  onStatus,
  onFailed,
  onRecognized,
  onModelState,
  onModelShown,
  onHotspot,
  controlsRef,
}) {
  const containerRef = useRef(null)
  const hotspotRef = useRef(null)
  const activeIdRef = useRef(null)
  const callbacksRef = useRef({})
  const hasHotspot = targets.some((target) => target.hotspot)

  // Os callbacks podem mudar a cada render sem reiniciar a câmera.
  useEffect(() => {
    callbacksRef.current = {
      onStatus,
      onFailed,
      onRecognized,
      onModelState,
      onModelShown,
      onHotspot,
    }
  }, [onStatus, onFailed, onRecognized, onModelState, onModelShown, onHotspot])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const callbacks = () => callbacksRef.current
    const byId = new Map(targets.map((target) => [target.id, target]))

    const abort = new AbortController()
    let disposed = false
    let mindar = null
    let gestureControls = null
    let placeholders = null
    // Formas neutras na cena: recursos do kit, liberados só por placeholders.dispose().
    const placeholderMeshes = []
    let loader = null
    // Por carta: âncora, conteúdo (gestos) e pivô onde o modelo é colocado.
    const slots = new Map()
    // Cache da sessão: id -> { status: loading | ready, scene, mixer }.
    // Uma falha remove a entrada, para tentar de novo no próximo reconhecimento.
    const models = new Map()
    const timers = new Set()
    const shown = new Set()
    const clock = new THREE.Clock()
    let activeId = null
    activeIdRef.current = null

    const hideHotspot = () => {
      const button = hotspotRef.current
      if (button && !button.hidden) button.hidden = true
    }

    // Encerramento síncrono e idempotente: câmera, rastreamento, modelos e DOM.
    const endSession = () => {
      if (disposed) return
      disposed = true
      abort.abort()
      timers.forEach(clearTimeout)
      timers.clear()
      gestureControls?.cleanup()
      gestureControls = null
      if (controlsRef?.current === controls) controlsRef.current = null
      hideHotspot()
      activeId = null
      activeIdRef.current = null
      models.forEach((entry) => {
        if (!entry.scene) return
        entry.mixer?.stopAllAction()
        entry.mixer?.uncacheRoot(entry.scene)
        entry.scene.removeFromParent()
        disposeObject(entry.scene)
      })
      models.clear()
      placeholderMeshes.forEach((mesh) => mesh.removeFromParent())
      placeholderMeshes.length = 0
      if (mindar) {
        mindar.dispose()
        disposeObject(mindar.scene)
        mindar = null
      }
      placeholders?.dispose()
      placeholders = null
      slots.clear()
      container.replaceChildren()
    }

    // Disponível antes de qualquer operação assíncrona.
    const controls = {
      // Volta à posição inicial só o conteúdo da carta atual.
      reset: () => gestureControls?.resetTransform(),
      stop: endSession,
      // Foto da câmera com o modelo, só por ação da pessoa.
      capture: () => {
        if (disposed || !mindar?.video) return Promise.reject(new Error('capture'))
        return captureFrame(container, mindar.video, mindar.renderer, mindar.scene, mindar.camera)
      },
    }
    if (controlsRef) controlsRef.current = controls

    const fail = (error) => {
      if (disposed) return
      const kind = classifyArError(error)
      endSession()
      if (kind !== 'aborted') callbacks().onFailed?.(kind)
    }

    // Só a carta atual e visível pode mudar o que a tela mostra.
    const isCurrent = (id) => !disposed && activeId === id && slots.get(id)?.anchor.visible

    const reportModel = (id, state) => {
      if (isCurrent(id)) callbacks().onModelState?.(id, state)
    }

    const announceReady = (id) => {
      if (!isCurrent(id)) return
      callbacks().onModelState?.(id, 'ready')
      // Só conta para o álbum com o modelo real carregado e a carta reconhecida.
      if (!shown.has(id)) {
        shown.add(id)
        callbacks().onModelShown?.(id)
      }
    }

    // GLB carregado só quando a carta é reconhecida, uma vez por sessão.
    const loadModel = (target) => {
      const entry = { status: 'loading', scene: null, mixer: null }
      models.set(target.id, entry)
      let settled = false
      const failModel = () => {
        if (models.get(target.id) === entry) models.delete(target.id)
        reportModel(target.id, 'error')
      }
      const timer = setTimeout(() => {
        timers.delete(timer)
        if (settled || disposed) return
        settled = true
        failModel()
      }, MODEL_TIMEOUT)
      timers.add(timer)

      loader.loadAsync(target.modelUrl).then(
        (gltf) => {
          // Chegou depois do fim da sessão ou do tempo limite: descartado na hora.
          if (disposed || settled || models.get(target.id) !== entry) {
            disposeObject(gltf.scene)
            return
          }
          settled = true
          clearTimeout(timer)
          timers.delete(timer)
          const model = gltf.scene
          // Como na galeria: sem mapa de ambiente, superfícies metálicas
          // ficariam escuras; acabamento fosco preserva as cores da textura.
          model.traverse((child) => {
            if (!child.isMesh || !child.material) return
            const materials = Array.isArray(child.material) ? child.material : [child.material]
            materials.forEach((material) => {
              if ('metalness' in material) material.metalness = 0
              if ('roughness' in material) material.roughness = 1
            })
          })
          const fit =fitModelOnCard(new THREE.Box3().setFromObject(model))
          if (!fit) {
            disposeObject(model)
            failModel()
            return
          }
          model.scale.multiplyScalar(fit.scale)
          model.position.set(
            model.position.x * fit.scale + fit.position.x,
            model.position.y * fit.scale + fit.position.y,
            model.position.z * fit.scale + fit.position.z
          )
          if (gltf.animations?.length) {
            entry.mixer = new THREE.AnimationMixer(model)
            entry.mixer.clipAction(gltf.animations[0]).play()
          }
          // Fica na âncora da própria carta: o MindAR a esconde quando a carta some.
          slots.get(target.id).pivot.add(model)
          entry.scene = model
          entry.status = 'ready'
          announceReady(target.id)
        },
        () => {
          if (disposed || settled) return
          settled = true
          clearTimeout(timer)
          timers.delete(timer)
          failModel()
        }
      )
    }

    const handleFound = (target) => {
      if (disposed) return
      activeId = target.id
      activeIdRef.current = target.id
      callbacks().onRecognized?.(target.id)
      if (!target.modelUrl) {
        callbacks().onModelState?.(target.id, 'placeholder')
      } else {
        const entry = models.get(target.id)
        if (!entry) {
          callbacks().onModelState?.(target.id, 'loading')
          loadModel(target)
        } else if (entry.status === 'loading') {
          callbacks().onModelState?.(target.id, 'loading')
        } else {
          announceReady(target.id)
        }
      }
      callbacks().onStatus?.('found')
    }

    const handleLost = (target) => {
      if (disposed || activeId !== target.id) return
      hideHotspot()
      callbacks().onStatus?.('lost')
    }

    // Ponto de destaque: projetado a cada quadro direto no DOM, sem estado React.
    const hotspotWorld = new THREE.Vector3()
    const updateHotspot = () => {
      const button = hotspotRef.current
      if (!button || !mindar) return
      const target = activeId ? byId.get(activeId) : null
      const entry = target ? models.get(target.id) : null
      let show = false
      if (target?.hotspot && entry?.status === 'ready' && isCurrent(target.id)) {
        hotspotWorld.fromArray(target.hotspot.point).applyMatrix4(entry.scene.matrixWorld)
        hotspotWorld.project(mindar.camera)
        const canvas = mindar.renderer.domElement
        show =
          Math.abs(hotspotWorld.x) <= 1 && Math.abs(hotspotWorld.y) <= 1 && hotspotWorld.z < 1
        if (show) {
          // O canvas pode ser maior que a área visível (recortado como a câmera).
          const x = canvas.offsetLeft + ((hotspotWorld.x + 1) / 2) * canvas.offsetWidth
          const y = canvas.offsetTop + ((1 - hotspotWorld.y) / 2) * canvas.offsetHeight
          show = x >= 0 && y >= 0 && x <= container.clientWidth && y <= container.clientHeight
          button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
        }
        if (show && button.dataset.for !== target.id) {
          button.dataset.for = target.id
          button.setAttribute('aria-label', `${target.hotspot.label}: abrir informações`)
        }
      }
      if (button.hidden === show) button.hidden = !show
    }

    const init = async () => {
      callbacks().onStatus?.('loading')

      // Só o alvo é validado antes de pedir a câmera; modelos vêm sob demanda.
      let targetBuffer
      try {
        const { status, buffer } = await withTimeout(
          loadArTarget(abort.signal),
          TARGET_TIMEOUT,
          'target'
        )
        if (status !== 'available') throw arError('target')
        targetBuffer = buffer
      } catch (error) {
        fail(error)
        return
      }
      if (disposed) return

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

      loader = new GLTFLoader()
      placeholders = createPlaceholderKit()

      // âncora (carta, Z para fora) > conteúdo (gestos) > pivô (Y-up -> +Z) > modelo
      targets.forEach((target) => {
        const anchor = mindar.addAnchor(target.index)
        const content = new THREE.Group()
        const pivot = new THREE.Group()
        pivot.rotation.x = MODEL_PIVOT_ROTATION_X
        if (!target.modelUrl) {
          const mesh = placeholders.create()
          placeholderMeshes.push(mesh)
          pivot.add(mesh)
        }
        content.add(pivot)
        anchor.group.add(content)
        anchor.onTargetFound = () => handleFound(target)
        anchor.onTargetLost = () => handleLost(target)
        slots.set(target.id, { anchor, content, pivot })
      })

      gestureControls = setupGestures(
        container,
        () => (activeId ? slots.get(activeId)?.content : null),
        { axis: 'z', initialScale: 1 }
      )
      mindar.onError = fail

      callbacks().onStatus?.('camera')
      try {
        await mindar.start(targetBuffer)
      } catch (error) {
        fail(error)
        return
      }
      if (disposed) return
      renderer.setAnimationLoop(() => {
        const delta = clock.getDelta()
        models.forEach((entry) => entry.mixer?.update(delta))
        renderer.render(scene, camera)
        updateHotspot()
      })
      callbacks().onStatus?.('searching')
    }

    init().catch(fail)

    return endSession
  }, [targets, controlsRef])

  return (
    <>
      <div ref={containerRef} className="ar-scene" />
      {hasHotspot && (
        <button
          ref={hotspotRef}
          type="button"
          className="button button--light ar-view__hotspot"
          style={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }}
          hidden
          onClick={() => {
            const id = activeIdRef.current
            if (id) callbacksRef.current.onHotspot?.(id)
          }}
        >
          <Icon name="info" />
        </button>
      )}
    </>
  )
}
