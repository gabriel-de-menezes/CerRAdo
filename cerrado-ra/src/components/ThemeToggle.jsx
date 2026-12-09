import { useContext, useState } from 'react'
import { flushSync } from 'react-dom'
import { ThemeContext } from '../lib/themeContext'
import Icon from './Icon'

const REVEAL_MS = 700
const FADE_MS = 450

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

// Botão do cabeçalho: sol de dia, lua à noite. O nome acessível é fixo
// ("Modo noite") e aria-pressed diz se está ligado.
export default function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext)
  const night = theme === 'night'
  // O giro só acontece depois de um toque, não ao abrir cada tela.
  const [switched, setSwitched] = useState(false)

  const onClick = (event) => {
    setSwitched(true)
    const root = document.documentElement
    const nextTheme = night ? 'day' : 'night'
    // Troca já no DOM (o efeito do React confirma depois), para a captura
    // da transição pegar a página com o tema novo.
    const apply = () => {
      root.dataset.theme = nextTheme
      flushSync(toggleTheme)
    }

    if (prefersReducedMotion()) {
      apply()
      return
    }

    // Sem View Transitions (navegadores mais antigos): as cores esmaecem.
    if (typeof document.startViewTransition !== 'function') {
      root.classList.add('theme-fading')
      apply()
      window.setTimeout(() => root.classList.remove('theme-fading'), FADE_MS)
      return
    }

    // O tema novo se espalha num círculo que nasce no botão, como o
    // amanhecer ou o anoitecer tomando a tela.
    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const transition = document.startViewTransition(apply)
    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          },
          {
            duration: REVEAL_MS,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        )
      })
      .catch(() => {})
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onClick}
      aria-label="Modo noite"
      aria-pressed={night}
      title={night ? 'Voltar para o dia' : 'Mudar para a noite'}
    >
      {/* A chave recria o ícone a cada troca, para a animação rodar de novo. */}
      <Icon
        key={theme}
        name={night ? 'moon' : 'sun'}
        size={22}
        className={switched ? 'theme-toggle__icon is-switching' : 'theme-toggle__icon'}
      />
    </button>
  )
}
