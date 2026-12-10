// Gera os áudios das narrações com uma voz neural (Microsoft Edge, via
// edge-tts) e grava em public/narracao/<chave>.mp3, mais a lista de chaves em
// src/data/narracoes.json. Só gera o que falta; apaga áudios que sobraram.
//
// Requisitos: edge-tts (pip install edge-tts) e ffmpeg no PATH.
//   npm run narracoes
//   EDGE_TTS=/caminho/edge-tts VOZ=pt-BR-ThalitaMultilingualNeural npm run narracoes
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'public/narracao')
const MANIFEST = join(ROOT, 'src/data/narracoes.json')
const EDGE_TTS = process.env.EDGE_TTS || 'edge-tts'
const VOICE = process.env.VOZ || 'pt-BR-FranciscaNeural'
const RATE = process.env.VELOCIDADE || '-6%'
const PARALLEL = 4

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] })
    let err = ''
    child.stderr.on('data', (chunk) => (err += chunk))
    child.on('error', reject)
    child.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} saiu com ${code}: ${err.slice(-400)}`))
    )
  })
}

async function synthesize(text, file) {
  const raw = join(tmpdir(), `narracao-${process.pid}-${Math.random().toString(36).slice(2)}.mp3`)
  try {
    for (let attempt = 1; ; attempt++) {
      try {
        await run(EDGE_TTS, ['--voice', VOICE, `--rate=${RATE}`, '--text', text, '--write-media', raw])
        break
      } catch (error) {
        if (attempt >= 3) throw error
        await new Promise((resolve) => setTimeout(resolve, 1500 * attempt))
      }
    }
    // Mono, 32 kbps: voz limpa com arquivos pequenos (~4 KB por segundo).
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000', '-b:a', '32k', file])
  } finally {
    rmSync(raw, { force: true })
  }
}

const server = await createServer({
  configFile: false,
  root: ROOT,
  // Cache próprio: não pode mexer no node_modules/.vite do servidor de dev aberto.
  cacheDir: join(tmpdir(), 'cerrado-narracoes-vite'),
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, entries: [] },
})
const { narrationCatalog } = await server.ssrLoadModule('/src/lib/narrationCatalog.js')
const { narrationKey } = await server.ssrLoadModule('/src/lib/narrationKey.js')
await server.close()

const texts = narrationCatalog()
const entries = new Map()
for (const text of texts) {
  const key = narrationKey(text)
  if (entries.has(key) && entries.get(key) !== text) throw new Error(`Colisão de chave: ${key}`)
  entries.set(key, text)
}

mkdirSync(OUT, { recursive: true })
const pending = [...entries].filter(([key]) => !existsSync(join(OUT, `${key}.mp3`)))
console.log(`${entries.size} trechos, ${pending.length} para gerar com ${VOICE}.`)

let done = 0
const failed = []
async function worker() {
  while (pending.length) {
    const [key, text] = pending.shift()
    try {
      await synthesize(text, join(OUT, `${key}.mp3`))
    } catch (error) {
      failed.push(key)
      console.error(`\nFalhou "${text.slice(0, 50)}…": ${error.message}`)
    }
    done += 1
    process.stdout.write(`\r${done} gerados`)
  }
}
await Promise.all(Array.from({ length: PARALLEL }, worker))
if (done) process.stdout.write('\n')

// Remove áudios de textos que não existem mais.
for (const name of readdirSync(OUT)) {
  if (name.endsWith('.mp3') && !entries.has(name.slice(0, -4))) rmSync(join(OUT, name))
}

const available = [...entries.keys()].filter((key) => existsSync(join(OUT, `${key}.mp3`))).sort()
writeFileSync(MANIFEST, `${JSON.stringify(available)}\n`)
console.log(`${available.length} áudios disponíveis.${failed.length ? ` ${failed.length} falharam.` : ''}`)
if (failed.length) process.exitCode = 1
