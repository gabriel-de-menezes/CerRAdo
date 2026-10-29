/**
 * Utilitários de gestos de toque para manipular modelos 3D em RA:
 * - 1 dedo: rotação em torno do eixo Y
 * - 2 dedos: pinça para zoom (escala com limites mín/máx)
 */

export function setupGestures(domElement, targetGroup, options = {}) {
  const minScale = options.minScale || 0.3
  const maxScale = options.maxScale || 2.5
  const initialScale = targetGroup.scale.x

  let isTouching = false
  let previousTouchPosition = { x: 0, y: 0 }
  let initialPinchDistance = null
  let currentScale = initialScale

  const getDistance = (touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX
    const dy = touch1.clientY - touch2.clientY
    return Math.sqrt(dx * dx + dy * dy)
  }

  const onTouchStart = (e) => {
    if (e.touches.length === 1) {
      isTouching = true
      previousTouchPosition = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      }
    } else if (e.touches.length === 2) {
      isTouching = false
      initialPinchDistance = getDistance(e.touches[0], e.touches[1])
    }
  }

  const onTouchMove = (e) => {
    if (e.touches.length === 1 && isTouching) {
      const deltaX = e.touches[0].clientX - previousTouchPosition.x
      // Gira no eixo Y
      targetGroup.rotation.y += deltaX * 0.01

      previousTouchPosition = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      }
    } else if (e.touches.length === 2 && initialPinchDistance) {
      const currentDistance = getDistance(e.touches[0], e.touches[1])
      const factor = currentDistance / initialPinchDistance
      let nextScale = currentScale * factor

      if (nextScale < minScale) nextScale = minScale
      if (nextScale > maxScale) nextScale = maxScale

      targetGroup.scale.set(nextScale, nextScale, nextScale)
    }
  }

  const onTouchEnd = (e) => {
    if (e.touches.length < 2) {
      currentScale = targetGroup.scale.x
      initialPinchDistance = null
    }
    if (e.touches.length === 0) {
      isTouching = false
    }
  }

  const resetTransform = () => {
    targetGroup.rotation.set(0, 0, 0)
    targetGroup.scale.set(initialScale, initialScale, initialScale)
    currentScale = initialScale
  }

  domElement.addEventListener('touchstart', onTouchStart, { passive: true })
  domElement.addEventListener('touchmove', onTouchMove, { passive: true })
  domElement.addEventListener('touchend', onTouchEnd, { passive: true })

  return {
    cleanup: () => {
      domElement.removeEventListener('touchstart', onTouchStart)
      domElement.removeEventListener('touchmove', onTouchMove)
      domElement.removeEventListener('touchend', onTouchEnd)
    },
    resetTransform,
  }
}

