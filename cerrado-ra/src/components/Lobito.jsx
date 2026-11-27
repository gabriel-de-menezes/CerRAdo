// Lobito: lobo-guará guia do safari, em traço de desenho animado.
// Montado em partes (orelhas, cabeça, corpo, braços, rosto) para que cada
// pose recombine as mesmas peças. Cores próprias do personagem, afinadas
// com a paleta do guia (terracota, ocre, verde-mata, pergaminho).

const C = {
  line: '#2f2418',
  fur: '#c9662b',
  furDark: '#a24f1e',
  cream: '#f6ead3',
  black: '#2a2320',
  khaki: '#cdb27a',
  khakiDark: '#a88d55',
  khakiLight: '#e6d3a3',
  band: '#a6461f',
  strap: '#6b4a2b',
  binocular: '#3f4f2c',
  lens: '#8fb3b8',
  white: '#ffffff',
  tongue: '#d9705a',
}

const LINE = { stroke: C.line, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }

// Braço com contorno: manga cáqui perto do ombro, "luva" preta do
// lobo-guará no resto e a pata redonda na ponta.
function Arm({ points, className }) {
  const [shoulder, elbow, hand] = points
  const sleeveEnd = [
    shoulder[0] + (elbow[0] - shoulder[0]) * 0.6,
    shoulder[1] + (elbow[1] - shoulder[1]) * 0.6,
  ]
  const full = points.map((p) => p.join(',')).join(' ')
  const sleeve = [shoulder, sleeveEnd].map((p) => p.join(',')).join(' ')
  return (
    <g className={className}>
      <polyline points={full} fill="none" stroke={C.line} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={full} fill="none" stroke={C.black} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={sleeve} fill="none" stroke={C.line} strokeWidth="19" strokeLinecap="round" />
      <polyline points={sleeve} fill="none" stroke={C.khaki} strokeWidth="13" strokeLinecap="round" />
      <circle cx={hand[0]} cy={hand[1]} r="7.5" fill={C.black} {...LINE} />
    </g>
  )
}

const ARMS = {
  idle: [
    [[72, 128], [63, 151], [64, 174]],
    [[128, 128], [137, 151], [136, 174]],
  ],
  wave: [
    [[72, 128], [63, 151], [64, 174]],
    [[128, 128], [152, 110], [160, 82]],
  ],
  point: [
    [[72, 128], [55, 146], [68, 162]],
    [[128, 130], [153, 136], [179, 128]],
  ],
  celebrate: [
    [[72, 128], [52, 106], [44, 80]],
    [[128, 128], [148, 106], [156, 80]],
  ],
  think: [
    [[72, 128], [63, 151], [64, 174]],
    [[128, 128], [148, 144], [116, 124]],
  ],
  binoculars: [
    [[72, 128], [62, 110], [80, 96]],
    [[128, 128], [138, 110], [120, 96]],
  ],
}

// Rosto: olhos e boca mudam com a pose.
function Eyes({ mood }) {
  if (mood === 'joy') {
    // Olhos fechados de alegria (^ ^).
    return (
      <g fill="none" {...LINE} strokeWidth="3.5">
        <path d="M76 84 Q84 74 92 84" />
        <path d="M108 84 Q116 74 124 84" />
      </g>
    )
  }
  const look = mood === 'think' ? [-3, -4] : [1, 1]
  return (
    <g>
      {[84, 116].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="82" rx="9.5" ry="10.5" fill={C.white} {...LINE} />
          <circle cx={x + look[0]} cy={82 + look[1]} r="5.5" fill={C.black} />
          <circle cx={x + look[0] + 2} cy={82 + look[1] - 2.5} r="2" fill={C.white} />
        </g>
      ))}
      {mood === 'think' && (
        <path d="M107 66 Q116 60 126 66" fill="none" {...LINE} />
      )}
    </g>
  )
}

function Mouth({ mood }) {
  switch (mood) {
    case 'open':
    case 'joy':
      return (
        <g>
          <path d="M88 108 Q100 126 112 108 Z" fill={C.black} {...LINE} />
          <path d="M94 116 Q100 112 106 116 Q103 121 100 121 Q97 121 94 116 Z" fill={C.tongue} />
        </g>
      )
    case 'think':
      return <path d="M95 112 Q101 110 106 113" fill="none" {...LINE} />
    default:
      return <path d="M90 108 Q95 114 100 108 Q105 114 110 108" fill="none" {...LINE} />
  }
}

function Ears() {
  const ear = (
    <g>
      <path d="M68 64 C58 44 54 24 58 12 C66 12 82 30 93 50 Z" fill={C.fur} {...LINE} />
      <path d="M69 55 C63 42 61 30 62 21 C68 25 77 36 84 48 Z" fill={C.cream} />
    </g>
  )
  return (
    <g>
      {ear}
      <g transform="translate(200 0) scale(-1 1)">{ear}</g>
    </g>
  )
}

function Head({ mood, binoculars }) {
  return (
    <g>
      <path
        d="M100 44 C130 44 143 62 143 82 C143 98 132 108 119 113 L100 125 L81 113 C68 108 57 98 57 82 C57 62 70 44 100 44 Z"
        fill={C.fur}
        {...LINE}
      />
      {/* Bochechas e queixo claros */}
      <path d="M72 94 Q86 103 100 103 Q114 103 128 94 Q124 110 100 124 Q76 110 72 94 Z" fill={C.cream} />
      {/* Faixa mais escura do focinho */}
      <path d="M96 60 Q100 58 104 60 L106 92 Q100 95 94 92 Z" fill={C.furDark} opacity="0.55" />
      {!binoculars && <Eyes mood={mood} />}
      <ellipse cx="100" cy="98" rx="8" ry="5.5" fill={C.black} {...LINE} />
      <ellipse cx="97.5" cy="96.5" rx="2.4" ry="1.4" fill={C.white} opacity="0.8" />
      <Mouth mood={binoculars ? 'smile' : mood} />
    </g>
  )
}

// Capacete de safári (pith helmet) com faixa terracota.
function Hat() {
  return (
    <g>
      <ellipse cx="100" cy="53" rx="42" ry="8.5" fill={C.khakiDark} {...LINE} />
      <path d="M66 52 C66 24 134 24 134 52 Z" fill={C.khakiLight} {...LINE} />
      <path d="M67.5 45 Q100 38 132.5 45 L133.5 51 Q100 45 66.5 51 Z" fill={C.band} />
      <circle cx="100" cy="27.5" r="3.5" fill={C.khaki} {...LINE} />
    </g>
  )
}

function Body() {
  return (
    <g>
      {/* Pernas pretas e compridas, como as do lobo-guará */}
      <g fill="none" strokeLinecap="round">
        <path d="M84 200 L81 244" stroke={C.line} strokeWidth="15" />
        <path d="M84 200 L81 244" stroke={C.black} strokeWidth="9" />
        <path d="M116 200 L119 244" stroke={C.line} strokeWidth="15" />
        <path d="M116 200 L119 244" stroke={C.black} strokeWidth="9" />
      </g>
      <ellipse cx="77" cy="247" rx="11" ry="5.5" fill={C.black} {...LINE} />
      <ellipse cx="123" cy="247" rx="11" ry="5.5" fill={C.black} {...LINE} />
      {/* Bermuda */}
      <path d="M65 180 L135 180 L139 205 L106 205 L100 196 L94 205 L61 205 Z" fill={C.khakiDark} {...LINE} />
      {/* Camisa de safári */}
      <path d="M70 122 Q100 112 130 122 L137 186 Q100 195 63 186 Z" fill={C.khaki} {...LINE} />
      <path d="M100 118 L100 190" fill="none" stroke={C.khakiDark} strokeWidth="2" />
      <circle cx="100" cy="140" r="1.8" fill={C.line} />
      <circle cx="100" cy="156" r="1.8" fill={C.line} />
      <circle cx="100" cy="172" r="1.8" fill={C.line} />
      <path d="M76 140 h16 v13 h-16 Z" fill={C.khakiLight} {...LINE} strokeWidth="2" />
      <path d="M108 140 h16 v13 h-16 Z" fill={C.khakiLight} {...LINE} strokeWidth="2" />
      {/* Gola */}
      <path d="M86 117 L100 131 L92 134 Z" fill={C.khakiLight} {...LINE} strokeWidth="2.5" />
      <path d="M114 117 L100 131 L108 134 Z" fill={C.khakiLight} {...LINE} strokeWidth="2.5" />
      {/* Crina preta na nuca */}
      <ellipse cx="100" cy="118" rx="22" ry="8" fill={C.black} />
    </g>
  )
}

function Tail() {
  return (
    <g>
      <path
        d="M130 182 C162 188 180 164 172 138 C169 128 159 127 155 135 C160 156 150 170 128 172 Z"
        fill={C.fur}
        {...LINE}
      />
      <path d="M172 138 C169 128 159 127 155 135 C157 141 158 146 158 150 C165 148 171 144 172 138 Z" fill={C.cream} />
    </g>
  )
}

// Binóculos pendurados no peito, pela alça.
function HangingBinoculars() {
  return (
    <g>
      <path d="M76 124 Q96 150 112 160" fill="none" stroke={C.strap} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M124 124 Q122 146 120 158" fill="none" stroke={C.strap} strokeWidth="3.5" strokeLinecap="round" />
      <g transform="rotate(-8 116 168)">
        <rect x="103" y="158" width="11" height="19" rx="4" fill={C.binocular} {...LINE} strokeWidth="2.5" />
        <rect x="118" y="158" width="11" height="19" rx="4" fill={C.binocular} {...LINE} strokeWidth="2.5" />
        <rect x="112" y="163" width="8" height="6" fill={C.binocular} {...LINE} strokeWidth="2" />
        <ellipse cx="108.5" cy="177" rx="4.5" ry="2" fill={C.lens} />
        <ellipse cx="123.5" cy="177" rx="4.5" ry="2" fill={C.lens} />
      </g>
    </g>
  )
}

// Binóculos diante dos olhos.
function RaisedBinoculars() {
  return (
    <g>
      <rect x="93" y="76" width="14" height="9" fill={C.binocular} {...LINE} strokeWidth="2.5" />
      {[85, 115].map((x) => (
        <g key={x}>
          <circle cx={x} cy="82" r="13" fill={C.binocular} {...LINE} />
          <circle cx={x} cy="82" r="8" fill={C.lens} {...LINE} strokeWidth="2" />
          <circle cx={x - 3} cy="79" r="2.5" fill={C.white} opacity="0.85" />
        </g>
      ))}
    </g>
  )
}

const MOODS = {
  idle: 'smile',
  wave: 'open',
  point: 'smile',
  celebrate: 'joy',
  think: 'think',
  binoculars: 'smile',
}



// pose: idle | wave | point | celebrate | think | binoculars
export default function Lobito({ pose = 'idle', size = 160, className, title }) {
  const arms = ARMS[pose] || ARMS.idle
  const binocularsUp = pose === 'binoculars'
  const classes = ['lobito', `lobito--${pose}`, className].filter(Boolean).join(' ')
  return (
    <svg
      className={classes}
      viewBox="20 4 170 252"
      width={size}
      height={(size * 252) / 170}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <g className="lobito__figure">
        <Tail />
        <Ears />
        <Body />
        {!binocularsUp && <HangingBinoculars />}
        <Head mood={MOODS[pose] || 'smile'} binoculars={binocularsUp} />
        <Hat />
        <g className="lobito__arms">
          {arms.map((points, index) => (
            <Arm
              key={index}
              points={points}
              className={index === 0 ? 'lobito__arm lobito__arm--left' : 'lobito__arm lobito__arm--right'}
            />
          ))}
        </g>
        {binocularsUp && <RaisedBinoculars />}
      </g>
    </svg>
  )
}
