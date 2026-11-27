import { readdirSync, statSync } from 'node:fs'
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

// Inventário dos modelos, áudios e cartas que existem de fato em public/. O app só
// pede ao servidor arquivos listados aqui; caminhos previstos em animals.json
// sem arquivo correspondente aparecem como "em preparação".
function publicInventory(folders = ['models', 'audio', 'cards']) {
  const files = []
  const walk = (relative) => {
    let entries
    try {
      entries = readdirSync(new URL(`./public/${relative}/`, import.meta.url), {
        withFileTypes: true,
      })
    } catch {
      return
    }
    entries.forEach((entry) => {
      const path = `${relative}/${entry.name}`
      if (entry.isDirectory()) walk(path)
      else if (statSync(new URL(`./public/${path}`, import.meta.url)).size > 0) files.push(path)
    })
  }
  folders.forEach(walk)
  return files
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
    'import.meta.env.VITE_PUBLIC_INVENTORY': JSON.stringify(JSON.stringify(publicInventory())),
  },
})
