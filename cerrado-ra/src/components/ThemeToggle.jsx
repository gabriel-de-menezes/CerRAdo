import { useContext, useState } from 'react'
import { ThemeContext } from '../lib/themeContext'
import Icon from './Icon'

// Botão do cabeçalho: sol de dia, lua à noite. O nome acessível é fixo
// ("Modo noite") e aria-pressed diz se está ligado.
export default function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext)
  const night = theme === 'night'
  // O giro só acontece depois de um toque, não ao abrir cada tela.
  const [switched, setSwitched] = useState(false)

  const onClick = () => {
    setSwitched(true)
    toggleTheme()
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
