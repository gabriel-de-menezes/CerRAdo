import { useEffect, useImperativeHandle, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Ângulos das vistas, medidos a partir do eixo +Z do modelo (frente do glTF).
const VIEWS = {
  inicial: { azimuth: Math.PI * 0.32, polar: Math.PI * 0.42 },
  lado: { azimuth: Math.PI * 0.5, polar: Math.PI * 0.47 },
  frente: { azimuth: 0, polar: Math.PI * 0.44 },
}
const ROTATE_STEP = Math.PI / 6
const ZOOM_STEP = 1.25
const MIN_POLAR = Math.PI * 0.12
const MAX_POLAR = Math.PI * 0.58
const TWEEN_MS = 420

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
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

// Sombra de contato simples para o modelo não parecer flutuar.
function createContactShadow() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(47, 58, 34, 0.35)')
  gradient.addColorStop(1, 'rgba(47, 58, 34, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

export default function ModelViewer({ src, label, autoRotate, onStatus, onProgress, ref }) {
  const containerRef = useRef(null)
  const apiRef = useRef(null)
  const callbacksRef = useRef({ onStatus, onProgress })
  const autoRotateRef = useRef(autoRotate)

  useEffect(() => {
    callbacksRef.current = { onStatus, onProgress }
  }, [onStatus, onProgress])

  useEffect(() => {
    autoRotateRef.current = autoRotate
    apiRef.current?.setAutoRotate(autoRotate)
  }, [autoRotate])

  useImperativeHandle(
    ref,
    () => ({
      rotate: (direction) => apiRef.current?.rotate(direction),
      zoom: (direction) => apiRef.current?.zoom(direction),
      tilt: (direction) => apiRef.current?.tilt(direction),
      view: (name) => apiRef.current?.view(name),
      reset: () => apiRef.current?.reset(),
    }),
    []
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const report = (status) => callbacksRef.current.onStatus?.(status)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      report('nowebgl')
      return undefined
    }

    let disposed = false
    const reducedMotion = prefersReducedMotion()
    renderer.outputEncoding = THREE.sRGBEncoding
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    const canvas = renderer.domElement
    canvas.className = 'viewer__canvas'
    canvas.setAttribute('aria-hidden', 'true')
    container.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100)
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6b5a3a, 1.05))
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1)
    keyLight.position.set(2, 3, 2.5)
    scene.add(keyLight)
    const fillLight = new THREE.DirectionalLight(0xffe8c8, 0.35)
    fillLight.position.set(-2.5, 1, -2)
    scene.add(fillLight)

    const controls = new OrbitControls(camera, canvas)
    controls.enablePan = false
    controls.enableDamping = !reducedMotion
    controls.dampingFactor = 0.08
    controls.rotateSpeed = 0.8
    controls.minPolarAngle = MIN_POLAR
    controls.maxPolarAngle = MAX_POLAR
    controls.autoRotateSpeed = 1.2
    controls.autoRotate = false

    // O modelo é normalizado para caber numa esfera de raio 1 centrada na origem.
    const radius = 1
    let fitDistance = 4
    let modelReady = false
    let userAdjusted = false
    let tween = null
    const spherical = new THREE.Spherical()
    const offset = new THREE.Vector3()

    const computeFit = () => {
      const verticalFov = THREE.MathUtils.degToRad(camera.fov)
      const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect)
      const fov = Math.min(verticalFov, horizontalFov)
      // A esfera envolvente garante o animal inteiro em qualquer ângulo de órbita.
      fitDistance = (radius / Math.sin(fov / 2)) * 1.04
      controls.minDistance = radius * 1.25
      controls.maxDistance = fitDistance * 1.7
    }

    const currentSpherical = () => {
      offset.copy(camera.position).sub(controls.target)
      return new THREE.Spherical().setFromVector3(offset)
    }

    const applySpherical = (value) => {
      offset.setFromSpherical(value)
      camera.position.copy(controls.target).add(offset)
      camera.lookAt(controls.target)
    }

    const moveTo = (target, animate = true) => {
      target.phi = THREE.MathUtils.clamp(target.phi, MIN_POLAR, MAX_POLAR)
      target.radius = THREE.MathUtils.clamp(target.radius, controls.minDistance, controls.maxDistance)
      if (!animate || reducedMotion) {
        tween = null
        applySpherical(target)
        controls.update()
        return
      }
      const from = currentSpherical()
      // Gira pelo caminho mais curto.
      let deltaTheta = target.theta - from.theta
      deltaTheta = Math.atan2(Math.sin(deltaTheta), Math.cos(deltaTheta))
      tween = {
        from,
        to: new THREE.Spherical(target.radius, target.phi, from.theta + deltaTheta),
        start: performance.now(),
      }
    }

    const viewSpherical = (name) => {
      const preset = VIEWS[name] || VIEWS.inicial
      return new THREE.Spherical(fitDistance, preset.polar, preset.azimuth)
    }

    const stopAutoRotate = () => {
      controls.autoRotate = false
    }

    const api = {
      rotate(direction) {
        userAdjusted = true
        stopAutoRotate()
        const next = currentSpherical()
        next.theta += direction * ROTATE_STEP
        moveTo(next)
      },
      tilt(direction) {
        userAdjusted = true
        stopAutoRotate()
        const next = currentSpherical()
        next.phi += direction * (Math.PI / 12)
        moveTo(next)
      },
      zoom(direction) {
        userAdjusted = true
        stopAutoRotate()
        const next = currentSpherical()
        next.radius *= direction > 0 ? 1 / ZOOM_STEP : ZOOM_STEP
        moveTo(next)
      },
      view(name) {
        userAdjusted = true
        stopAutoRotate()
        moveTo(viewSpherical(name))
      },
      reset() {
        userAdjusted = false
        moveTo(viewSpherical('inicial'))
        controls.autoRotate = modelReady && autoRotateRef.current && !reducedMotion
      },
      setAutoRotate(enabled) {
        controls.autoRotate = modelReady && enabled && !reducedMotion && !userAdjusted
      },
    }
    apiRef.current = api

    const onControlStart = () => {
      userAdjusted = true
      tween = null
      stopAutoRotate()
    }
    controls.addEventListener('start', onControlStart)

    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      computeFit()
      if (!userAdjusted) {
        tween = null
        applySpherical(viewSpherical('inicial'))
      } else {
        const current = currentSpherical()
        if (current.radius > controls.maxDistance) {
          current.radius = controls.maxDistance
          applySpherical(current)
        }
      }
      controls.update()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    const onContextLost = (event) => {
      event.preventDefault()
      if (!disposed) report('error')
    }
    canvas.addEventListener('webglcontextlost', onContextLost)

    renderer.setAnimationLoop(() => {
      if (tween) {
        const progress = Math.min((performance.now() - tween.start) / TWEEN_MS, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        spherical.set(
          THREE.MathUtils.lerp(tween.from.radius, tween.to.radius, eased),
          THREE.MathUtils.lerp(tween.from.phi, tween.to.phi, eased),
          THREE.MathUtils.lerp(tween.from.theta, tween.to.theta, eased)
        )
        applySpherical(spherical)
        if (progress === 1) tween = null
      }
      controls.update()
      renderer.render(scene, camera)
    })

    report('loading')
    const loader = new GLTFLoader()
    loader.load(
      src,
      (gltf) => {
        const model = gltf.scene
        if (disposed) {
          disposeObject(model)
          return
        }
        const bounds = new THREE.Box3().setFromObject(model)
        const size = bounds.getSize(new THREE.Vector3())
        const center = bounds.getCenter(new THREE.Vector3())
        const modelRadius = size.length() / 2
        if (!Number.isFinite(modelRadius) || modelRadius <= 0) {
          disposeObject(model)
          report('error')
          return
        }
        const scale = radius / modelRadius
        model.scale.setScalar(scale)
        model.position.copy(center).multiplyScalar(-scale)

        // Sem mapa de ambiente, superfícies metálicas ficariam escuras:
        // preserva as cores da textura com acabamento fosco.
        model.traverse((child) => {
          if (!child.isMesh || !child.material) return
          const materials = Array.isArray(child.material) ? child.material : [child.material]
          materials.forEach((material) => {
            if ('metalness' in material) material.metalness = 0
            if ('roughness' in material) material.roughness = 1
          })
        })

        const shadow = createContactShadow()
        shadow.scale.set(size.x * scale * 1.6, size.z * scale * 1.2, 1)
        shadow.position.y = -size.y * scale * 0.5 + 0.002
        scene.add(shadow)
        scene.add(model)

        modelReady = true
        api.setAutoRotate(autoRotateRef.current)
        report('ready')
      },
      (event) => {
        if (disposed || !event.lengthComputable || !event.total) return
        callbacksRef.current.onProgress?.(event.loaded / event.total)
      },
      () => {
        if (!disposed) report('error')
      }
    )

    return () => {
      disposed = true
      apiRef.current = null
      resizeObserver.disconnect()
      renderer.setAnimationLoop(null)
      controls.removeEventListener('start', onControlStart)
      controls.dispose()
      canvas.removeEventListener('webglcontextlost', onContextLost)
      disposeObject(scene)
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }, [src])

  const handleKeyDown = (event) => {
    const api = apiRef.current
    if (!api) return
    const actions = {
      ArrowLeft: () => api.rotate(-1),
      ArrowRight: () => api.rotate(1),
      ArrowUp: () => api.tilt(-1),
      ArrowDown: () => api.tilt(1),
      '+': () => api.zoom(1),
      '=': () => api.zoom(1),
      '-': () => api.zoom(-1),
      Home: () => api.reset(),
      0: () => api.reset(),
    }
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  return (
    <div
      ref={containerRef}
      className="viewer__stage"
      role="group"
      aria-roledescription="visualizador 3D"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    />
  )
}
