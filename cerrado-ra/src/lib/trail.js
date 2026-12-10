// Geometria da trilha do safari, compartilhada pelo desenho do caminho e
// pelo carrinho que passeia por ele.
//
// O SVG do caminho usa um viewBox de 100 unidades de largura por 100 de
// altura para cada parada, esticado (preserveAspectRatio="none") sobre o
// mapa. Por isso x é sempre uma porcentagem da largura do mapa e cada parada
// fica no meio da sua linha (y = i * 100 + 50).

// Posição horizontal de cada parada (em %), em zigue-zague, como uma trilha.
// Bem aberto (20/80) para as linhas retas passarem longe dos nomes.
const TRAIL_X = [50, 80, 50, 20]
export const trailX = (index) => TRAIL_X[index % TRAIL_X.length]

const stopPoint = (i) => [trailX(i), i * 100 + 50]

// Caminho pontilhado ligando as paradas, nas unidades do viewBox: trechos
// retos de centro a centro (as quinas ficam escondidas atrás dos círculos).
export function trailPath(total) {
  let d = `M ${trailX(0)} 50`
  for (let i = 1; i < total; i++) {
    d += ` L ${stopPoint(i).join(' ')}`
  }
  return d
}

// Postura do carrinho (desenhado virado para a direita) num ponto da trilha:
// vira para o lado em que anda e inclina o nariz para baixo, de leve, já que
// a trilha sempre desce pela tela.
function pose(x, y, dx, dy) {
  const facing = dx < 0 ? -1 : 1
  const slope = (Math.atan2(Math.abs(dy), Math.abs(dx)) * 180) / Math.PI
  const tilt = slope * 0.35
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scaleX(${facing}) rotate(${tilt.toFixed(1)}deg)`
}

// Trechos da trilha em pixels do mapa, com o comprimento de cada um.
function segments(total, width, height) {
  const sx = width / 100
  const sy = height / (total * 100)
  const list = []
  for (let i = 1; i < total; i++) {
    const [x0, y0] = stopPoint(i - 1)
    const [x1, y1] = stopPoint(i)
    const from = [x0 * sx, y0 * sy]
    const to = [x1 * sx, y1 * sy]
    list.push({ from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) })
  }
  return list
}

// Quadros-chave para percorrer a trilha inteira em velocidade constante na
// tela: os offsets seguem o comprimento real em pixels, que muda com a
// largura do mapa. Em cada parada o carrinho está atrás da plaquinha, e é
// ali que ele dá meia-volta; a volta ao início também fica escondida.
export function trailKeyframes(total, width, height) {
  const list = segments(total, width, height)
  const length = list.reduce((sum, s) => sum + s.length, 0)
  const keyframes = []
  let at = 0
  list.forEach(({ from, to, length: size }) => {
    const dx = to[0] - from[0]
    const dy = to[1] - from[1]
    const offset = length ? at / length : 0
    at += size
    keyframes.push({ offset, transform: pose(from[0], from[1], dx, dy) })
    keyframes.push({ offset: length ? at / length : 1, transform: pose(to[0], to[1], dx, dy) })
  })
  return { length, keyframes }
}

// Posição fixa para quem prefere movimento reduzido: estacionado no meio do
// primeiro trecho, entre as duas primeiras paradas.
export function trailParked(total, width, height) {
  const [{ from, to }] = segments(total, width, height)
  return pose((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, to[0] - from[0], to[1] - from[1])
}
