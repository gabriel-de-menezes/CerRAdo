import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createGltfLoader } from '../lib/gltf'
import { loadArTarget } from '../lib/arTarget'
import { arError, classifyArError, withTimeout } from './arLifecycle'
import { createContactShadowKit } from './contactShadow'
import { setupGestures } from './gestures'
import { createPlaceholderKit } from './placeholder'
import { fitModelOnCard, MODEL_PIVOT_ROTATION_X, presentYaw } from './pose'
import { SafeMindARThree } from './SafeMindARThree'

const MODEL_TIMEOUT = 45000
const TARGET_TIMEOUT = 20000
// O reconhecimento das cartas (TensorFlow.js) divide a placa de vídeo com o
// 3D: acima de 2x a diferença não aparece na tela, mas pesa no celular.
const MAX_PIXEL_RATIO = 2
// Entrada do animal ao reconhecer a carta: cresce de leve, em ~0,4 s. Só
// quando a carta estava fora há um tempo (não a cada piscada do rastreamento).
const POP_DURATION = 420
const POP_AFTER_LOST = 1200

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// 0 -> 1 com um leve passo além do fim (easeOutBack suave).
function popScale(t) {
  const k = 1.4
  const u = t - 1
  return 0.6 + 0.4 * (1 + (k + 1) * u * u * u + k * u * u)
}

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

// targets: [{ index, id, modelUrl | null }] — todas as cartas
// compiladas no .mind; lista estável (a cena reinicia se ela mudar).
// Status enviados por onStatus: loading | camera | searching | found | lost
// onRecognized(id): carta reconhecida (qualquer uma das compiladas).
// onModelState(id, estado): loading | ready | placeholder | error, só para a
//   carta atual e visível.
// Falhas da sessão enviadas por onFailed: veja classifyArError. Falha no
// modelo não fecha a câmera: vira onModelState('error') e é tentada de novo
// quando a carta voltar a ser reconhecida.
export default function ArScene({
  targets,
  onStatus,
  onFailed,
  onRecognized,
  onModelState,
  controlsRef,
}) {
  const containerRef = useRef(null)
  const callbacksRef = useRef({})

  // Os callbacks podem mudar a cada render sem reiniciar a câmera.
  useEffect(() => {
    callbacksRef.current = {
      onStatus,
      onFailed,
      onRecognized,
      onModelState,
    }
  }, [onStatus, onFailed, onRecognized, onModelState])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const callbacks = () => callbacksRef.current

    const abort = new AbortController()
    let disposed = false
    let mindar = null
    let gestureControls = null
    let placeholders = null
    let shadows = null
    // Sombras de contato na cena: recursos do kit, liberados só por shadows.dispose().
    const shadowMeshes = []
    // Formas neutras na cena: recursos do kit, liberados só por placeholders.dispose().
    const placeholderMeshes = []
    let loader = null
    // Por carta: âncora, conteúdo (gestos) e pivô onde o modelo é colocado.
    const slots = new Map()
    // Cache da sessão: id -> { status: loading | ready, scene, mixer }.
    // Uma falha remove a entrada, para tentar de novo no próximo reconhecimento.
    const models = new Map()
    const timers = new Set()
    const clock = new THREE.Clock()
    let activeId = null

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
      activeId = null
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
      shadowMeshes.forEach((mesh) => mesh.removeFromParent())
      shadowMeshes.length = 0
      if (mindar) {
        mindar.dispose()
        disposeObject(mindar.scene)
        mindar = null
      }
      placeholders?.dispose()
      placeholders = null
      shadows?.dispose()
      shadows = null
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
      if (isCurrent(id)) callbacks().onModelState?.(id, 'ready')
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
          // Pegada do animal de frente (para a sombra) e, já virado em três
          // quartos, a caixa que precisa caber na carta.
          const upright = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3())
          const yaw = presentYaw(upright)
          model.rotation.y += yaw
          const bounds = new THREE.Box3().setFromObject(model)
          const fit = fitModelOnCard(bounds)
          if (!fit || !Number.isFinite(upright.x) || !Number.isFinite(upright.z)) {
            disposeObject(model)
            failModel()
            return
          }
          const shadow = shadows.create(upright.x * fit.scale, upright.z * fit.scale)
          shadow.rotation.y = yaw
          shadowMeshes.push(shadow)
          slots.get(target.id).pivot.add(shadow)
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
      const slot = slots.get(target.id)
      const now = performance.now()
      if (slot && !prefersReducedMotion() && (slot.lostAt === null || now - slot.lostAt > POP_AFTER_LOST)) {
        slot.popStart = now
        slot.pivot.scale.setScalar(popScale(0))
      }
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
      const slot = slots.get(target.id)
      if (slot) slot.lostAt = performance.now()
      if (disposed || activeId !== target.id) return
      callbacks().onStatus?.('lost')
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO))
      // A cena está no espaço da câmera (+Y = alto da tela, +Z = rumo a quem
      // olha). A luz principal vem de cima, um pouco de lado e da frente, como
      // luz do dia: ilumina o dorso, que é o mais visto, e dá volume. Antes ela
      // vinha de baixo e deixava o dorso escuro e o modelo achatado.
      scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6b5a3a, 1.05))
      const keyLight = new THREE.DirectionalLight(0xfff8ee, 1.15)
      keyLight.position.set(0.7, 1.6, 1.4)
      scene.add(keyLight)

      loader = createGltfLoader()
      placeholders = createPlaceholderKit()
      shadows = createContactShadowKit()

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
          const shadow = shadows.create(0.46, 0.4)
          shadowMeshes.push(shadow)
          pivot.add(shadow)
        }
        content.add(pivot)
        anchor.group.add(content)
        anchor.onTargetFound = () => handleFound(target)
        anchor.onTargetLost = () => handleLost(target)
        slots.set(target.id, { anchor, content, pivot, lostAt: null, popStart: null })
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
      // Sem carta à vista não há o que desenhar: a tela é limpa uma vez e o
      // 3D descansa, deixando a placa de vídeo para o reconhecimento.
      let clearedEmpty = false
      renderer.setAnimationLoop(() => {
        const delta = clock.getDelta()
        if (!mindar.anchors.some((anchor) => anchor.visible)) {
          if (!clearedEmpty) renderer.render(scene, camera)
          clearedEmpty = true
          return
        }
        clearedEmpty = false
        const now = performance.now()
        slots.forEach((slot) => {
          if (slot.popStart == null) return
          const t = Math.min(1, (now - slot.popStart) / POP_DURATION)
          slot.pivot.scale.setScalar(t >= 1 ? 1 : popScale(t))
          if (t >= 1) slot.popStart = null
        })
        models.forEach((entry) => entry.mixer?.update(delta))
        renderer.render(scene, camera)
      })
      callbacks().onStatus?.('searching')
    }

    init().catch(fail)

    return endSession
  }, [targets, controlsRef])

  return <div ref={containerRef} className="ar-scene" />
}
