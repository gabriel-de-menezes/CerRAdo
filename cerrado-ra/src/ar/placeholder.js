import * as THREE from 'three'

// Forma neutra para cartas cujo modelo 3D ainda não existe: um seixo
// low-poly, sem textura, para mostrar que a carta foi reconhecida sem fingir
// ser outro animal. Geometria e material são compartilhados pelas cartas
// da sessão e liberados uma única vez em dispose().
export function createPlaceholderKit() {
  const radius = 0.2
  const geometry = new THREE.IcosahedronGeometry(radius, 0)
  const material = new THREE.MeshStandardMaterial({
    color: 0xb8a684,
    roughness: 0.95,
    metalness: 0,
    flatShading: true,
  })
  const flatten = 0.6

  return {
    // Espaço do modelo (Y para cima): apoiado no papel, no centro da carta.
    create() {
      const mesh = new THREE.Mesh(geometry, material)
      mesh.scale.set(1.15, flatten, 1)
      mesh.position.y = radius * flatten
      mesh.rotation.y = 0.4
      mesh.name = 'placeholder'
      return mesh
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
