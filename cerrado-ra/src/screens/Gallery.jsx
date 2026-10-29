import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import animalsData from '../data/animals.json'
import ArToolbar from '../components/ArToolbar'
import CuriosityPanel from '../components/CuriosityPanel'
import Hotspot from '../components/Hotspot'

function disposeModel(model) {
  model.traverse((object) => {
    if (!object.isMesh) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material]
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (value?.isTexture) value.dispose()
      })
      material.dispose()
    })
  })
}

export default function Gallery({ onBack }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [modelStatus, setModelStatus] = useState('loading')
  const [showCuriosity, setShowCuriosity] = useState(true)
  const [activeHotspot, setActiveHotspot] = useState(null)
  const [soundActive, setSoundActive] = useState(true)
  const mountRef = useRef(null)

  const currentAnimal = animalsData[selectedIndex]
  const modelUrl = currentAnimal.modelo

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let isMounted = true
    let animationFrameId
    const scene = new THREE.Scene()

    // Fundo gradiente em tom terroso do Cerrado
    scene.background = new THREE.Color(0x766854)

    const camera = new THREE.PerspectiveCamera(
      42,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0.35, 2.6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)

    // Iluminação plana e uniforme, sem reflexos especulares ou pontos de luz brilhantes
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0)
    scene.add(ambientLight)

    // ──────────────────────────────────────────────────────────
    // Fundo Low-Poly Facetado (Poligonal do Cerrado)
    // ──────────────────────────────────────────────────────────
    const bgGeo = new THREE.PlaneGeometry(10, 10, 8, 8)
    const pos = bgGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const z = (Math.sin(i * 1.7) * 0.15) + (Math.cos(i * 2.3) * 0.1)
      pos.setZ(i, z)
    }
    bgGeo.computeVertexNormals()

    const colors = []
    const topColor = new THREE.Color(0x736756)
    const groundColor = new THREE.Color(0x9E6941)
    for (let i = 0; i < pos.count; i++) {
      const yNorm = (pos.getY(i) + 5) / 10
      const c = topColor.clone().lerp(groundColor, 1 - yNorm)
      colors.push(c.r, c.g, c.b)
    }
    bgGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

    const bgMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.1,
      flatShading: true,
    })
    const bgMesh = new THREE.Mesh(bgGeo, bgMat)
    bgMesh.position.set(0, 0, -2.0)
    scene.add(bgMesh)

    // ──────────────────────────────────────────────────────────
    // Carregamento do Modelo 3D Low Poly (Centralizado sem a carta)
    // ──────────────────────────────────────────────────────────
    const modelRoot = new THREE.Group()
    modelRoot.position.set(0, 0, 0)
    scene.add(modelRoot)

    const loader = new GLTFLoader()
    setModelStatus('loading')

    loader.load(
      modelUrl,
      (gltf) => {
        if (!isMounted) {
          disposeModel(gltf.scene)
          return
        }

        const model = gltf.scene
        const bounds = new THREE.Box3().setFromObject(model)
        const size = bounds.getSize(new THREE.Vector3())
        const center = bounds.getCenter(new THREE.Vector3())
        const largestDimension = Math.max(size.x, size.y, size.z)

        if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
          setModelStatus('error')
          disposeModel(model)
          return
        }

        const scale = 1.45 / largestDimension
        model.scale.setScalar(scale)
        model.position.set(
          -center.x * scale,
          -bounds.min.y * scale - 0.4,
          -center.z * scale
        )

        // Remove brilhos especulares, reflexos e sombras duras para preservar as cores puras low poly
        model.traverse((child) => {
            if (child.isMesh && child.material) {
              const mats = Array.isArray(child.material) ? child.material : [child.material]
              mats.forEach((mat) => {
                if ('roughness' in mat) mat.roughness = 1.0
                if ('metalness' in mat) mat.metalness = 0.0
                if ('envMapIntensity' in mat) mat.envMapIntensity = 0.0
              })
            }
          })

        modelRoot.add(model)
        setModelStatus('ready')
      },
      undefined,
      (error) => {
        if (!isMounted) return
        console.warn('Erro ao carregar modelo 3D:', error)
        setModelStatus('error')
      }
    )

    // Controles de rotação suave por arraste (touch ou mouse)
    let isDragging = false
    let prevX = 0
    let targetRotationY = 0

    const onPointerDown = (e) => {
      isDragging = true
      prevX = e.clientX || (e.touches && e.touches[0].clientX) || 0
    }

    const onPointerMove = (e) => {
      if (!isDragging) return
      const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0
      const deltaX = currentX - prevX
      prevX = currentX
      targetRotationY += deltaX * 0.015
    }

    const onPointerUp = () => {
      isDragging = false
    }

    const domElement = renderer.domElement
    domElement.addEventListener('mousedown', onPointerDown)
    window.addEventListener('mousemove', onPointerMove)
    window.addEventListener('mouseup', onPointerUp)
    domElement.addEventListener('touchstart', onPointerDown, { passive: true })
    window.addEventListener('touchmove', onPointerMove, { passive: true })
    window.addEventListener('touchend', onPointerUp)

    camera.lookAt(0, 0, 0)

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)

      if (!isDragging) {
        targetRotationY += 0.003
      }
      modelRoot.rotation.y += (targetRotationY - modelRoot.rotation.y) * 0.1

      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      isMounted = false
      window.removeEventListener('resize', handleResize)
      domElement.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('mousemove', onPointerMove)
      window.removeEventListener('mouseup', onPointerUp)
      domElement.removeEventListener('touchstart', onPointerDown)
      window.removeEventListener('touchmove', onPointerMove)
      window.removeEventListener('touchend', onPointerUp)
      cancelAnimationFrame(animationFrameId)
      disposeModel(modelRoot)
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [modelUrl, currentAnimal])

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#766854',
      }}
    >
      {/* Barra Superior `<  Lobo-guará  🔊` */}
      <ArToolbar
        animalName={currentAnimal.nomeComum}
        onBack={onBack}
        soundActive={soundActive}
        onToggleSound={() => setSoundActive(!soundActive)}
      />

      {/* Área 3D do Three.js */}
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          inset: 0,
          cursor: 'grab',
        }}
      />

      {/* Ponto Interativo Flutuante ⓘ sobre o Animal */}
      <div
        onClick={() => {
          if (currentAnimal.hotspot) {
            setActiveHotspot(currentAnimal.hotspot)
          } else {
            setShowCuriosity(true)
          }
        }}
        style={{
          position: 'absolute',
          top: '42%',
          left: '52%',
          transform: 'translate(-50%, -50%)',
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          backgroundColor: '#D9A32B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.85rem',
          fontWeight: 'bold',
          cursor: 'pointer',
          zIndex: 30,
          boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
          border: '2px solid #FFFFFF',
        }}
        title="Ponto Interativo"
      >
        <span>i</span>
        {/* Anel Pulsante Dourado */}
        <div
          style={{
            position: 'absolute',
            inset: '-6px',
            borderRadius: '50%',
            border: '2px solid rgba(217, 163, 43, 0.7)',
            animation: 'pulseHotspot 1.8s infinite',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Seletor rápido de Animais 1 a 5 */}
      <div
        style={{
          position: 'absolute',
          top: '72px',
          right: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          zIndex: 35,
        }}
      >
        {animalsData.map((a, idx) => (
          <button
            key={a.id}
            onClick={() => setSelectedIndex(idx)}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: idx === selectedIndex ? '2px solid #D9A32B' : '1px solid rgba(255, 255, 255, 0.25)',
              backgroundColor: idx === selectedIndex ? '#A6461F' : 'rgba(38, 32, 22, 0.75)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.8rem',
              cursor: 'pointer',
              backdropFilter: 'blur(4px)',
              transition: 'all 0.2s ease',
            }}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      {/* Painel Inferior Claro de Curiosidade */}
      <CuriosityPanel
        animal={currentAnimal}
        isOpen={showCuriosity}
        onClose={() => setShowCuriosity(!showCuriosity)}
      />

      {/* Modal de Detalhes do Ponto Interativo */}
      {activeHotspot && (
        <Hotspot
          hotspotData={activeHotspot}
          onClose={() => setActiveHotspot(null)}
        />
      )}

      {/* Animação CSS para o anel pulsante */}
      <style>{`
        @keyframes pulseHotspot {
          0% { transform: scale(0.9); opacity: 0.9; }
          60% { transform: scale(1.6); opacity: 0; }
          100% { transform: scale(0.9); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
