import { useEffect, useState } from 'react'
import { getSpecies } from '../lib/species'

export const ROUTES = [
  'inicio',
  'album',
  'explorar',
  'ficha',
  'desafio',
  'camera',
  'quiz',
  'como-usar',
  'imprimir',
  'preferencias',
  'creditos',
]

// Rotas que exibem uma espécie: #/explorar/<id> ou #/explorar?especie=<id>.
export const SPECIES_ROUTES = ['explorar', 'ficha', 'desafio']

function decode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

// Devolve { route, speciesId, missingId }. Rota de espécie sem ID válido cai
// no álbum (com o ID pedido em missingId), nunca em outra espécie.
export function parseHash(hash = window.location.hash) {
  const raw = hash.replace(/^#\/?/, '')
  const [path = '', query = ''] = raw.split('?')
  const [name = '', param = ''] = path.split('/').map(decode)
  const route = ROUTES.includes(name) ? name : 'inicio'
  if (!SPECIES_ROUTES.includes(route)) return { route, speciesId: null, missingId: null }
  const id = param || new URLSearchParams(query).get('especie') || ''
  if (getSpecies(id)) return { route, speciesId: id, missingId: null }
  return { route: 'album', speciesId: null, missingId: id || null }
}

export function routeHref(name) {
  return name === 'inicio' ? '#/' : `#/${name}`
}

// Roteamento por hash: funciona em qualquer hospedagem estática e mantém
// Voltar/Avançar e links diretos coerentes, inclusive na troca de espécie.
export function useHashRoute() {
  const [state, setState] = useState(() => ({ ...parseHash(), changes: 0 }))

  useEffect(() => {
    const onChange = () => {
      setState((previous) => {
        const next = parseHash()
        if (
          next.route === previous.route &&
          next.speciesId === previous.speciesId &&
          next.missingId === previous.missingId
        ) {
          return previous
        }
        return { ...next, changes: previous.changes + 1 }
      })
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return state
}
