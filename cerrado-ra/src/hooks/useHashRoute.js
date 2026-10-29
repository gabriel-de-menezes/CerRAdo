import { useEffect, useState } from 'react'

export const ROUTES = [
  'inicio',
  'explorar',
  'camera',
  'ficha',
  'quiz',
  'album',
  'como-usar',
  'preferencias',
  'creditos',
]

function parseHash() {
  const name = window.location.hash.replace(/^#\/?/, '').split(/[?#]/)[0]
  return ROUTES.includes(name) ? name : 'inicio'
}

export function routeHref(name) {
  return name === 'inicio' ? '#/' : `#/${name}`
}

// Roteamento por hash: funciona em qualquer hospedagem estática e mantém
// o botão Voltar do navegador coerente com a navegação do app.
export function useHashRoute() {
  const [state, setState] = useState(() => ({ route: parseHash(), changes: 0 }))

  useEffect(() => {
    const onChange = () => {
      setState((previous) => {
        const route = parseHash()
        if (route === previous.route) return previous
        return { route, changes: previous.changes + 1 }
      })
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return state
}
