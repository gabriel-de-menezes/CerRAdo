import { useEffect, useRef } from 'react'
import { trailKeyframes, trailParked } from '../lib/trail'

// Carrinho de safari que percorre a trilha devagar, na camada de fundo do
// mapa (atrás das paradas). O mapa muda de tamanho com a tela e com o tamanho
// do texto, então o trajeto é recalculado em pixels sempre que ele muda,
// mantendo o ponto em que o carrinho estava. Com movimento reduzido, ele fica
// estacionado entre as duas primeiras paradas. No tema noite, os faróis
// acendem (variável --scene-night-on, definida no mapa da trilha).

const SPEED = 28 // pixels por segundo
const MIN_DURATION = 30000

const C = {
  line: '#2f2418',
  khaki: '#cdb27a',
  khakiLight: '#e6d3a3',
  band: '#a6461f',
  tire: '#2a2320',
  lens: '#8fb3b8',
  light: '#f6ead3',
  beam: '#ffe6a3',
  tail: '#e0482c',
}

// Peças que só aparecem à noite (faróis e lanterna acesos).
const NIGHT = { opacity: 'var(--scene-night-on, 0)' }

const LINE = { stroke: C.line, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }

function Wheel({ cx }) {
  return (
    <g className="cart__wheel">
      <circle cx={cx} cy="31" r="6" fill={C.tire} {...LINE} />
      <circle cx={cx} cy="31" r="2.6" fill={C.khaki} />
      <path d={`M${cx - 4} 31h8M${cx} 27v8`} stroke={C.khaki} strokeWidth="1.2" />
    </g>
  )
}

export default function SafariCart({ total }) {
  const ref = useRef(null)

  useEffect(() => {
    const cart = ref.current
    const map = cart?.parentElement
    if (!cart || !map) return undefined

    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let animation = null
    let visible = true
    let size = ''

    const stop = () => {
      if (!animation) return 0
      const { progress } = animation.effect.getComputedTiming()
      animation.cancel()
      animation = null
      return progress ?? 0
    }

    const build = () => {
      const width = map.clientWidth
      const height = map.clientHeight
      if (!width || !height) return
      const progress = stop()

      if (motion?.matches || typeof cart.animate !== 'function') {
        cart.style.transform = trailParked(total, width, height)
        cart.dataset.state = 'parked'
        return
      }

      const { keyframes, length } = trailKeyframes(total, width, height)
      const duration = Math.max(MIN_DURATION, (length / SPEED) * 1000)
      cart.style.transform = ''
      animation = cart.animate(keyframes, { duration, iterations: Infinity, easing: 'linear' })
      animation.currentTime = progress * duration
      if (!visible) animation.pause()
      cart.dataset.state = visible ? 'moving' : 'paused'
    }

    const resize = new ResizeObserver(() => {
      const next = `${map.clientWidth}x${map.clientHeight}`
      if (next === size) return
      size = next
      build()
    })
    resize.observe(map)

    // Fora da tela não há por que andar.
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!animation) return
      if (visible) animation.play()
      else animation.pause()
      cart.dataset.state = visible ? 'moving' : 'paused'
    })
    view.observe(map)

    motion?.addEventListener('change', build)

    return () => {
      resize.disconnect()
      view.disconnect()
      motion?.removeEventListener('change', build)
      stop()
    }
  }, [total])

  return (
    <div className="trail__cart" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 64 40" focusable="false">
        <defs>
          <linearGradient id="carrinho-facho" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={C.beam} stopOpacity="0.75" />
            <stop offset="1" stopColor={C.beam} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="carrinho-brilho">
            <stop offset="0.2" stopColor={C.beam} stopOpacity="0.9" />
            <stop offset="1" stopColor={C.beam} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="carrinho-lanterna">
            <stop offset="0.2" stopColor={C.tail} stopOpacity="0.8" />
            <stop offset="1" stopColor={C.tail} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Faróis acesos: facho à frente e uma poça de luz no chão */}
        <g style={NIGHT}>
          <ellipse cx="84" cy="37" rx="22" ry="4" fill="url(#carrinho-facho)" opacity="0.6" />
          <path d="M56 26L104 15Q108 28 104 41L56 29z" fill="url(#carrinho-facho)" />
        </g>
        <ellipse cx="33" cy="37.5" rx="25" ry="2.5" fill="rgba(47, 36, 24, 0.22)" />
        <g className="cart__body">
          {/* Estepe na traseira */}
          <circle cx="7.5" cy="22" r="5.5" fill={C.tire} {...LINE} />
          <circle cx="7.5" cy="22" r="2" fill={C.khaki} />
          {/* Toldo e colunas */}
          <path d="M12 18V9M27 18V9" {...LINE} fill="none" />
          <rect x="9" y="6" width="33" height="4" rx="1.5" fill={C.khakiLight} {...LINE} />
          {/* Para-brisa */}
          <path d="M37 18l4-9h2.5l-3 9z" fill={C.lens} {...LINE} />
          {/* Carroceria com a faixa terracota do guia */}
          <path
            d="M9 31V20q0-2 2-2h30l5 4h9q3 0 3 3v6z"
            fill={C.khaki}
            {...LINE}
          />
          <path d="M10 24.5h47" stroke={C.band} strokeWidth="3" />
          <circle cx="56" cy="27.5" r="1.4" fill={C.light} stroke={C.line} strokeWidth="1" />
          <rect x="9.5" y="27" width="2" height="2.6" rx="0.6" fill={C.tail} />
          <g style={NIGHT}>
            <circle cx="56.5" cy="27.5" r="5" fill="url(#carrinho-brilho)" />
            <circle cx="56" cy="27.5" r="1.4" fill="#fffbe8" />
            <circle cx="10.5" cy="28.3" r="3.6" fill="url(#carrinho-lanterna)" />
          </g>
        </g>
        <Wheel cx={19} />
        <Wheel cx={47} />
      </svg>
    </div>
  )
}
