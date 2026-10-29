import { createContext } from 'react'

// Número de trocas de tela já feitas na sessão. Na primeira carga o foco
// fica no início do documento; depois de cada navegação vai para o título.
export const RouteChangeContext = createContext(0)
