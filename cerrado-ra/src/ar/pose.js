// Posicionamento do modelo sobre a carta (funções puras, sem Three.js).
//
// A âncora do MindAR fica no centro da carta: a carta ocupa o plano XY, com
// largura 1 e a normal apontando para +Z (para fora do papel). Modelos glTF
// usam Y para cima. Um pivô girado +90° em X leva o Y do modelo para o +Z da
// carta; com a carta sobre a mesa, o lobo fica em pé sobre ela, de frente
// para a borda inferior da carta.
export const MODEL_PIVOT_ROTATION_X = Math.PI / 2

// Apresentação em três quartos, como a vista inicial da galeria 3D: de
// frente para quem olha, bichos compridos e baixos (tamanduá, tatu, onça)
// mostravam quase só o dorso visto de cima. Virado um pouco, aparece o
// perfil e o rosto ao mesmo tempo. O encaixe na carta é medido já virado.
export const MODEL_PRESENT_YAW = (30 * Math.PI) / 180

// Só vale para bichos compridos (comprimento bem maior que a largura). Uma
// sucuri enrolada ou um carcará de asas abertas não ganham nada virados e
// ficariam menores para caber na carta.
export function presentYaw(size) {
  return size.x > 0 && size.z / size.x > 1.6 ? MODEL_PRESENT_YAW : 0
}

// Limites, em larguras de carta, no espaço do modelo (Y para cima):
// x = largura da carta, z = altura da carta (1,4), y = altura acima do papel.
export const CARD_FIT = { width: 0.9, depth: 1.25, height: 1 }

// Recebe os limites do modelo (min/max em X, Y, Z) e devolve a escala
// uniforme e o deslocamento que centralizam o modelo na carta e apoiam a
// parte mais baixa (as patas) em y = 0. Proporções não são alteradas.
export function fitModelOnCard(bounds, fit = CARD_FIT) {
  const size = {
    x: bounds.max.x - bounds.min.x,
    y: bounds.max.y - bounds.min.y,
    z: bounds.max.z - bounds.min.z,
  }
  const values = [size.x, size.y, size.z, bounds.min.y]
  if (!values.every(Number.isFinite) || Math.max(size.x, size.y, size.z) <= 0) return null
  const limits = [
    size.x > 0 ? fit.width / size.x : Infinity,
    size.z > 0 ? fit.depth / size.z : Infinity,
    size.y > 0 ? fit.height / size.y : Infinity,
  ]
  const scale = Math.min(...limits)
  return {
    scale,
    position: {
      x: -((bounds.min.x + bounds.max.x) / 2) * scale,
      y: -bounds.min.y * scale,
      z: -((bounds.min.z + bounds.max.z) / 2) * scale,
    },
  }
}

export function clampScale(value, min, max) {
  return Math.min(max, Math.max(min, value))
}
