import { clampScale } from './pose'

/**
 * Gestos para manipular o modelo em RA, ouvidos só no elemento da cena:
 * - 1 dedo (ou mouse): gira em torno do eixo vertical do conteúdo
 * - 2 dedos: pinça para zoom, com escala limitada
 *
 * Sobre a carta, o eixo vertical é o Z da âncora (normal do papel).
 * Aceita um grupo, uma lista (todos recebem a mesma transformação) ou uma
 * função que devolve o grupo atual (ex.: só o da carta reconhecida); nesse
 * caso a escala inicial vem de options.initialScale (padrão 1).
 */
export function setupGestures(domElement, target, options = {}) {
  const axis = options.axis || 'z'
  const resolve = typeof target === 'function' ? target : () => target
  const currentGroups = () => {
    const value = resolve()
    if (!value) return []
    return Array.isArray(value) ? value : [value]
  }
  const initialScale =
    typeof target === 'function' ? options.initialScale || 1 : currentGroups()[0].scale.x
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
    const first = currentGroups()[0]
    pinch = pointers.size === 2 && first ? { distance: distance(), scale: first.scale.x } : null
  }

  const onPointerMove = (event) => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    const current = { x: event.clientX, y: event.clientY }
    pointers.set(event.pointerId, current)
    if (pointers.size === 1) {
      const delta = (current.x - previous.x) * 0.01
      currentGroups().forEach((group) => {
        group.rotation[axis] += delta
      })
    } else if (pointers.size === 2 && pinch && pinch.distance > 0) {
      const next = clampScale((pinch.scale * distance()) / pinch.distance, minScale, maxScale)
      currentGroups().forEach((group) => group.scale.setScalar(next))
    }
  }

  const onPointerEnd = (event) => {
    pointers.delete(event.pointerId)
    pinch = null
  }

  const resetTransform = () => {
    currentGroups().forEach((group) => {
      group.rotation.set(0, 0, 0)
      group.scale.setScalar(initialScale)
    })
  }

  domElement.addEventListener('pointerdown', onPointerDown)
  domElement.addEventListener('pointermove', onPointerMove)
  domElement.addEventListener('pointerup', onPointerEnd)
  domElement.addEventListener('pointercancel', onPointerEnd)
  // O sistema pode tomar o toque (notificação, gesto de borda) sem pointerup:
  // sem isto o dedo ficaria "preso" e o giro e o zoom sairiam errados.
  domElement.addEventListener('lostpointercapture', onPointerEnd)

  return {
    cleanup: () => {
      domElement.removeEventListener('pointerdown', onPointerDown)
      domElement.removeEventListener('pointermove', onPointerMove)
      domElement.removeEventListener('pointerup', onPointerEnd)
      domElement.removeEventListener('pointercancel', onPointerEnd)
      domElement.removeEventListener('lostpointercapture', onPointerEnd)
      pointers.clear()
    },
    resetTransform,
  }
}
