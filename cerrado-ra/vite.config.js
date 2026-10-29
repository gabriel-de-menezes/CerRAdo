import { statSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

// O alvo de RA só é anunciado ao app se o arquivo compilado existir de fato
// em public/targets no momento do build (ou ao iniciar o servidor de dev).
function arTargetPresent() {
  try {
    return statSync(new URL('./public/targets/cartas.mind', import.meta.url)).size > 0
  } catch {
    return false
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), basicSsl()],
  server: { host: true }, // expõe na rede local
  define: {
    'import.meta.env.VITE_AR_TARGET_PRESENT': JSON.stringify(String(arTargetPresent())),
  },
})
