import { createContext } from 'react'

// Rota atual ({ route, speciesId, changes }) para a navegação e o foco do título.
export const RouteContext = createContext({ route: 'inicio', speciesId: null, changes: 0 })
