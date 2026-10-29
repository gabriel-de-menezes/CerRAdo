import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js'
import { setupGestures } from './gestures'

export default function ArScene({ onTargetFound, onTargetLost }) {
  const containerRef = useRef(null)
  const mindarThreeRef = useRef(null)

  useEffect(() => {
    let isMounted = true
    let mixer = null
    const clock = new THREE.Clock()
    let gestureControls = null

    const initMindAR = async () => {
      try {
        // Inicialização do MindAR Three.js com parâmetros para redução de tremor
        const mindarThree = new MindARThree({
          container: containerRef.current,
          imageTargetSrc: '/targets/cartas.mind',
          filterMinCF: 0.0001,
          filterBeta: 0.001,
        })
        mindarThreeRef.current = mindarThree

        const { renderer, scene, camera } = mindarThree

        // Iluminação de cena
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.2)
        scene.add(ambientLight)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0)
        directionalLight.position.set(0, 2, 2)
        scene.add(directionalLight)

        // Grupo da âncora 0 (Lobo-guará)
        const anchor = mindarThree.addAnchor(0)
        const contentGroup = new THREE.Group()
        anchor.group.add(contentGroup)

        // Configuração de gestos (rotação e zoom)
        if (containerRef.current) {
          gestureControls = setupGestures(containerRef.current, contentGroup)
        }

        // Cubo de teste para validação imediata (T05)
        const cubeGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.3)
        const cubeMaterial = new THREE.MeshStandardMaterial({
          color: 0xd97706,
          roughness: 0.3,
          metalness: 0.2,
        })
        const testCube = new THREE.Mesh(cubeGeometry, cubeMaterial)
        testCube.position.set(0, 0.15, 0)

        // Tenta carregar modelo 3D (.glb). Caso ainda não compilado/otimizado, exibe o cubo
        const loader = new GLTFLoader()
        loader.load(
          '/models/lobo-guara.glb',
          (gltf) => {
            if (!isMounted) return
            const model = gltf.scene
            // Escala e orientação padrão do modelo
            model.scale.set(0.15, 0.15, 0.15)
            model.position.set(0, 0, 0)
            contentGroup.add(model)

            if (gltf.animations && gltf.animations.length > 0) {
              mixer = new THREE.AnimationMixer(model)
              const action = mixer.clipAction(gltf.animations[0])
              action.play()
            }
          },
          undefined,
          (err) => {
            console.warn('Fallback para cubo de teste (T05):', err)
            contentGroup.add(testCube)
          }
        )

        anchor.onTargetFound = () => {
          if (onTargetFound) onTargetFound(0)
        }
        anchor.onTargetLost = () => {
          if (onTargetLost) onTargetLost(0)
        }

        await mindarThree.start()

        if (isMounted) {
          renderer.setAnimationLoop(() => {
            const delta = clock.getDelta()
            if (mixer) mixer.update(delta)
            renderer.render(scene, camera)
          })
        }
      } catch (err) {
        console.error('Erro ao inicializar MindAR:', err)
      }
    }

    initMindAR()

    return () => {
      isMounted = false
      if (gestureControls) {
        gestureControls.cleanup()
      }
      if (mindarThreeRef.current) {
        try {
          mindarThreeRef.current.stop()
          if (mindarThreeRef.current.renderer) {
            mindarThreeRef.current.renderer.setAnimationLoop(null)
          }
        } catch (e) {
          console.warn('Erro ao finalizar MindAR:', e)
        }
      }
    }
  }, [onTargetFound, onTargetLost])

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        position: 'relative',
        overflow: 'hidden',
      }}
    />
  )
}
