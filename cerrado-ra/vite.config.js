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
  // mind-ar importa ?raw/?worker&inline, que o esbuild do optimizeDeps não carrega;
  // fica fora da pré-otimização e só suas dependências CJS são pré-empacotadas.
  // tfjs-backend-webgl é importado direto pelo mind-ar; sem pré-empacotar, o
  // tfjs-core cru puxa long/seedrandom (CJS) e quebra com "module is not defined".
  // Empacotado junto do tfjs, compartilha a mesma instância do tfjs-core.
  optimizeDeps: {
    exclude: ['mind-ar'],
    include: [
      'mind-ar > svd-js',
      'mind-ar > ml-matrix',
      'mind-ar > tinyqueue',
      'mind-ar > @msgpack/msgpack',
      'mind-ar > @tensorflow/tfjs',
      'mind-ar > @tensorflow/tfjs-backend-webgl',
    ],
  },
  define: {
    'import.meta.env.VITE_AR_TARGET_PRESENT': JSON.stringify(String(arTargetPresent())),
  },
})
