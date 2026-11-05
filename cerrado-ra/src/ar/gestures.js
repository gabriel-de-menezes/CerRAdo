import { clampScale } from './pose'

/**
 * Gestos para manipular o modelo em RA, ouvidos só no elemento da cena:
 * - 1 dedo (ou mouse): gira em torno do eixo vertical do conteúdo
 * - 2 dedos: pinça para zoom, com escala limitada
 *
 * Sobre a carta, o eixo vertical é o Z da âncora (normal do papel).
 */
export function setupGestures(domElement, targetGroup, options = {}) {
  const axis = options.axis || 'z'
  const initialScale = targetGroup.scale.x
  const minScale = initialScale * (options.minScale || 0.5)
  const maxScale = initialScale * (options.maxScale || 2.5)
  const pointers = new Map()
  let pinch = null

  const distance = () => {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    domElement.setPointerCapture?.(event.pointerId)
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    pinch = pointers.size === 2 ? { distance: distance(), scale: targetGroup.scale.x } : null
  }

  const onPointerMove = (event) => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    const current = { x: event.clientX, y: event.clientY }
    pointers.set(event.pointerId, current)
    if (pointers.size === 1) {
      targetGroup.rotation[axis] += (current.x - previous.x) * 0.01
    } else if (pointers.size === 2 && pinch && pinch.distance > 0) {
      const next = clampScale((pinch.scale * distance()) / pinch.distance, minScale, maxScale)
      targetGroup.scale.setScalar(next)
    }
  }

  const onPointerEnd = (event) => {
    pointers.delete(event.pointerId)
    pinch = null
  }

  const resetTransform = () => {
    targetGroup.rotation.set(0, 0, 0)
    targetGroup.scale.setScalar(initialScale)
  }

  domElement.addEventListener('pointerdown', onPointerDown)
  domElement.addEventListener('pointermove', onPointerMove)
  domElement.addEventListener('pointerup', onPointerEnd)
  domElement.addEventListener('pointercancel', onPointerEnd)

  return {
    cleanup: () => {
      domElement.removeEventListener('pointerdown', onPointerDown)
      domElement.removeEventListener('pointermove', onPointerMove)
      domElement.removeEventListener('pointerup', onPointerEnd)
      domElement.removeEventListener('pointercancel', onPointerEnd)
      pointers.clear()
    },
    resetTransform,
  }
}
