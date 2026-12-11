import * as THREE from 'three'

// Sombra de contato: uma mancha macia sob o animal, no plano da carta, para
// ele parecer apoiado no papel em vez de flutuar sobre a imagem da câmera.
// Textura, geometria e material são compartilhados pela sessão e liberados
// uma única vez em dispose(); cada sombra é só um Mesh esticado na medida.
export function createContactShadowKit() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(24, 16, 8, 0.55)')
    gradient.addColorStop(0.45, 'rgba(24, 16, 8, 0.32)')
    gradient.addColorStop(1, 'rgba(24, 16, 8, 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  const geometry = new THREE.PlaneGeometry(1, 1)
  // Plano XY -> plano XZ (o "chão" no espaço do modelo, Y para cima).
  geometry.rotateX(-Math.PI / 2)
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  })

  return {
    // width/depth: pegada do modelo já em escala (largura e comprimento).
    create(width, depth) {
      const mesh = new THREE.Mesh(geometry, material)
      mesh.scale.set(Math.max(width, 0.05) * 1.25, 1, Math.max(depth, 0.05) * 1.1)
      mesh.position.y = 0.002
      mesh.renderOrder = -1
      mesh.name = 'contact-shadow'
      return mesh
    },
    dispose() {
      texture.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
