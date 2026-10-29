import * as THREE from 'three'

/**
 * Criação e manipulação de hotspots 3D com raycasting.
 */
export function createHotspot({ id, position, label, info }) {
  const geometry = new THREE.SphereGeometry(0.04, 16, 16)
  const material = new THREE.MeshBasicMaterial({
    color: 0xffaa00,
    transparent: true,
    opacity: 0.85,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.copy(position)
  mesh.userData = {
    isHotspot: true,
    id,
    label,
    info,
  }

  // Pulsação sutil do hotspot no loop de animação
  const animate = (time) => {
    const scale = 1 + Math.sin(time * 0.005) * 0.15
    mesh.scale.set(scale, scale, scale)
  }

  return {
    mesh,
    animate,
  }
}

export function setupHotspotRaycaster(camera, hotspotMeshes, onSelect) {
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()

  const handlePointerDown = (event) => {
    const clientX = event.touches ? event.touches[0].clientX : event.clientX
    const clientY = event.touches ? event.touches[0].clientY : event.clientY

    mouse.x = (clientX / window.innerWidth) * 2 - 1
    mouse.y = -(clientY / window.innerHeight) * 2 + 1

    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObjects(hotspotMeshes, false)

    if (intersects.length > 0) {
      const selected = intersects[0].object
      if (selected.userData && selected.userData.isHotspot) {
        onSelect(selected.userData)
      }
    }
  }

  window.addEventListener('pointerdown', handlePointerDown)

  return () => {
    window.removeEventListener('pointerdown', handlePointerDown)
  }
}

