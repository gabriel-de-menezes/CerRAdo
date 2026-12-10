// Cenário do Cerrado atrás da trilha do safari, no estilo do fundo das
// cartas: céu e morros facetados no horizonte, e o chão do campo visto de
// cima, com árvores tortas, ipês, cupinzeiros e uma vereda com buritis.
// As peças ficam em lados livres do zigue-zague e são medidas em em, então
// crescem junto com o texto sem deformar quando a largura muda.
//
// As cores vêm de variáveis --scene-* (screens.css): de dia, o dourado das
// cartas; no tema noite, a mesma paisagem ao luar, com lua, estrelas e os
// vaga-lumes dos cupinzeiros.

const v = (name) => ({ fill: `var(--scene-${name})` })
const stop = (name) => ({ stopColor: `var(--scene-${name})` })
// Peças só da noite ou só do dia: acendem e apagam por variável, que também
// atravessa o <use> (seletores de classe dentro de <symbol> não são confiáveis).
const NIGHT = { opacity: 'var(--scene-night-on)' }
const DAY = { opacity: 'var(--scene-day-on)' }

// Peças do cenário: tipo, posição (canto superior esquerdo, em % do mapa) e
// tamanho (em em). As linhas do mapa têm 10% de altura cada uma; as paradas
// ficam em 50, 80, 50, 20% da largura, ligadas por linhas retas.
const PIECES = [
  ['tree', 4, 1.6, 2.4],
  ['tree', 88, 2.4, 2],
  ['tree', 4, 10.5, 3.8],
  ['mound', 30, 15.2, 1.8],
  ['tuft', 10, 18.2, 1.4],
  ['tuft', 6, 22.5, 1.2],
  ['ipe', 78, 24.4, 3.4],
  ['tree', 74, 30.6, 3.8],
  ['mound', 89, 36.4, 1.6],
  ['tuft', 64, 38.6, 1.3],
  ['tree', 82, 41, 3],
  ['tuft', 6, 47.2, 1.4],
  ['tree', 6, 51.4, 3.8],
  ['mound', 32, 55.8, 1.9],
  ['tuft', 14, 57.8, 1.2],
  ['ipe', 4, 60.6, 3],
  ['tree', 84, 65.8, 3.2],
  ['buriti', 68, 70.2, 3.8],
  ['buriti', 87, 71.6, 3.2],
  ['tuft', 62, 77.6, 1.3],
  ['mound', 86, 81, 1.8],
  ['tree', 4, 85.6, 3.4],
  ['tuft', 22, 89.4, 1.2],
  ['ipe', 9, 90.6, 3.6],
  ['tuft', 34, 96.4, 1.4],
  ['tuft', 86, 96.8, 1.2],
]

// Estrelas de luar no céu do horizonte (só à noite): x em %, y em em, raio.
// Nada de dourado: estrelas douradas se confundiam com os pontos da trilha.
const STARS = [
  [6, 0.9, 1.2],
  [17, 2.4, 0.9],
  [28, 0.7, 1],
  [36, 2.1, 0.8],
  [44, 1.2, 1.2],
  [58, 0.6, 0.9],
  [63, 2.6, 1],
  [71, 1.3, 0.8],
  [92, 2.2, 1.1],
  [97, 0.8, 0.8],
]

// Vaga-lumes voando sobre a vereda e o campo (só à noite).
const FIREFLIES = [
  [64, 69.4],
  [73, 75.2],
  [93, 69.8],
  [12, 16.8],
  [40, 57.4],
  [27, 93.6],
]

// Árvore torta do Cerrado: tronco fino e retorcido, copa larga e achatada.
// A copa usa --scene-crown, que o ipê troca pelo amarelo.
function Tree({ id }) {
  return (
    <symbol id={id} viewBox="0 0 60 60" overflow="visible">
      <ellipse cx="31" cy="58" rx="13" ry="2.2" style={v('shadow')} />
      <path
        d="M31 58c-1-8 3-13-1-21-2-5 1-8 3-12M30 40c-4-3-8-6-11-10M33 34c3-2 6-5 8-9"
        fill="none"
        style={{ stroke: 'var(--scene-trunk)' }}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <g style={{ fill: 'var(--scene-crown)' }}>
        <ellipse cx="19" cy="27" rx="12" ry="5.5" />
        <ellipse cx="40" cy="22" rx="15" ry="7" />
        <ellipse cx="29" cy="17.5" rx="11" ry="6" />
      </g>
      <g style={{ fill: 'var(--scene-crown-light)' }} opacity="0.8">
        <path d="M10 25l9-3 9 3-10 1z" />
        <path d="M27 17l10-6 15 6-14 2z" />
      </g>
    </symbol>
  )
}

// Cupinzeiro; à noite, as larvas luminosas acendem pontinhos verdes nele,
// como nos campos do Cerrado.
function Mound({ id }) {
  return (
    <symbol id={id} viewBox="0 0 30 36" overflow="visible">
      <ellipse cx="15" cy="34.5" rx="13" ry="2" style={v('shadow')} />
      <path d="M3 35c1-9 3-15 5-21 1-6 4-12 8-12s5 7 6 13c2 6 5 12 6 20z" style={v('mound')} />
      <path d="M16 2c4 0 5 7 6 13 2 6 5 12 6 20H17c1-10 1-22-1-33z" style={v('mound-dark')} />
      <g style={NIGHT}>
        {[
          [11, 12],
          [17, 7],
          [8, 22],
          [20, 18],
          [13, 28],
          [23, 29],
          [15, 19],
        ].map(([cx, cy]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="2.6" fill="url(#cena-brilho)" />
            <circle cx={cx} cy={cy} r="0.8" style={v('firefly')} />
          </g>
        ))}
      </g>
    </symbol>
  )
}

function Buriti({ id }) {
  return (
    <symbol id={id} viewBox="0 0 50 70" overflow="visible">
      <ellipse cx="25" cy="68.5" rx="10" ry="1.8" style={v('shadow')} />
      <path
        d="M25 68c0-14 -1-30 0-48"
        style={{ stroke: 'var(--scene-trunk)' }}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <g style={v('palm')}>
        <path d="M25 20L3 14l4 7z" />
        <path d="M25 20L8 4l1 9z" />
        <path d="M25 20L25 0l-4 6z" />
        <path d="M25 20L42 4l-3 9z" />
        <path d="M25 20L47 14l-5 7z" />
        <path d="M25 20L14 30l7-1z" />
        <path d="M25 20L36 30l-7-1z" />
      </g>
    </symbol>
  )
}

function Tuft({ id }) {
  return (
    <symbol id={id} viewBox="0 0 20 12" overflow="visible">
      <path
        d="M3 12c0-4-2-6-3-8M7 12c0-5 0-8 2-11M10 12c0-4 2-7 4-9M14 12c1-3 3-5 5-6"
        fill="none"
        style={{ stroke: 'var(--scene-tuft)' }}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </symbol>
  )
}

const RENDER = {
  tree: { href: '#cena-arvore', ratio: 1 },
  ipe: { href: '#cena-arvore', ratio: 1, className: 'scene-ipe' },
  mound: { href: '#cena-cupinzeiro', ratio: 1.2 },
  buriti: { href: '#cena-buriti', ratio: 1.4 },
  tuft: { href: '#cena-tufo', ratio: 0.6 },
}

export default function TrailScene() {
  return (
    <svg className="trail__scene" width="100%" height="100%" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cena-chao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop('ground-top')} />
          <stop offset="0.5" style={stop('ground-mid')} />
          <stop offset="1" style={stop('ground-low')} />
        </linearGradient>
        <linearGradient id="cena-ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop('sky-top')} />
          <stop offset="1" style={stop('sky-low')} />
        </linearGradient>
        <linearGradient id="cena-vereda" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop('water-light')} />
          <stop offset="1" style={stop('water')} />
        </linearGradient>
        <radialGradient id="cena-brilho">
          <stop offset="0" style={{ stopColor: 'var(--scene-firefly)', stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: 'var(--scene-firefly)', stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="cena-halo">
          <stop offset="0.45" style={{ stopColor: 'var(--scene-moon)', stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: 'var(--scene-moon)', stopOpacity: 0 }} />
        </radialGradient>
        <Tree id="cena-arvore" />
        <Mound id="cena-cupinzeiro" />
        <Buriti id="cena-buriti" />
        <Tuft id="cena-tufo" />
      </defs>

      <rect width="100%" height="100%" fill="url(#cena-chao)" />

      {/* Manchas de capim no chão */}
      <g style={v('patch')} opacity="0.09">
        <ellipse cx="18%" cy="16%" rx="20%" ry="2.4%" />
        <ellipse cx="84%" cy="34%" rx="18%" ry="2.6%" />
        <ellipse cx="14%" cy="54%" rx="18%" ry="2.2%" />
        <ellipse cx="86%" cy="84%" rx="16%" ry="2%" />
        <ellipse cx="22%" cy="94%" rx="24%" ry="2.6%" />
      </g>

      {/* Horizonte: céu e morros facetados, como nas cartas */}
      <svg width="100%" height="6.5em" viewBox="0 0 100 40" preserveAspectRatio="none">
        <rect width="100" height="40" fill="url(#cena-ceu)" />
        <path d="M0 26L14 17 26 23 40 13 55 22 70 12 86 20 100 14V40H0z" style={v('hill-far')} />
        <path d="M14 17L26 23 20 26zM40 13L55 22 44 24zM70 12L86 20 76 22z" style={v('hill-far-light')} />
        <path d="M0 32L18 25 34 31 52 24 68 30 84 23 100 29V40H0z" style={v('hill-near')} />
        <path d="M18 25L34 31 24 33zM52 24L68 30 58 32zM84 23L100 29 92 31z" style={v('hill-near-light')} />
        <path d="M0 40V36Q50 31 100 36V40z" style={v('ground-top')} />
      </svg>

      <circle cx="80%" cy="1.6em" r="1.1em" style={{ ...v('sun'), ...DAY }} />

      {/* À noite: lua cheia com halo e estrelas de luar sobre os morros */}
      <g style={NIGHT}>
        <circle cx="80%" cy="1.7em" r="2.2em" fill="url(#cena-halo)" />
        <circle cx="80%" cy="1.7em" r="0.95em" style={v('moon')} />
        <circle cx="78.6%" cy="1.45em" r="0.22em" style={v('moon-shade')} />
        <circle cx="81.4%" cy="2.05em" r="0.15em" style={v('moon-shade')} />
        <g style={v('star')}>
          {STARS.map(([x, y, r]) => (
            <circle key={x} cx={`${x}%`} cy={`${y}em`} r={r} />
          ))}
        </g>
      </g>

      {/* Vereda: um olho d'água entre os buritis (à noite, com o reflexo da lua) */}
      <ellipse cx="81%" cy="76.4%" rx="15%" ry="1.1%" fill="url(#cena-vereda)" />
      <ellipse
        cx="84%"
        cy="76.2%"
        rx="5%"
        ry="0.25%"
        style={{ ...v('moon'), opacity: 'calc(var(--scene-night-on) * 0.55)' }}
      />

      {PIECES.map(([kind, x, y, size], index) => {
        const { href, ratio, className } = RENDER[kind]
        return (
          <use
            key={index}
            href={href}
            className={className}
            x={`${x}%`}
            y={`${y}%`}
            width={`${size}em`}
            height={`${(size * ratio).toFixed(2)}em`}
          />
        )
      })}

      <g style={NIGHT}>
        {FIREFLIES.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={`${x}%`} cy={`${y}%`} r="5" fill="url(#cena-brilho)" />
            <circle cx={`${x}%`} cy={`${y}%`} r="1.3" style={v('firefly')} />
          </g>
        ))}
      </g>
    </svg>
  )
}
