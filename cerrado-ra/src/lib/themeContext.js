import { createContext } from 'react'

// Tema em uso ("day" | "night") e a troca rápida do botão do cabeçalho.
export const ThemeContext = createContext({ theme: 'day', toggleTheme: () => {} })
