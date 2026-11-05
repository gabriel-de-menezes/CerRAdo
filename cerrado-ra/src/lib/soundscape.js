// Som ambiente e efeitos de interface sintetizados com Web Audio, no próprio
// aparelho. Não são gravações de animais. Tudo começa desligado e só toca
// depois que a pessoa ativa nas preferências; ao esconder a página, o
// contexto de áudio é suspenso.

const AudioContextClass =
  typeof window === 'undefined' ? null : window.AudioContext || window.webkitAudioContext

export const webAudioSupported = Boolean(AudioContextClass)

let context = null
let ambient = null
// O contexto só é criado depois de um gesto da pessoa; antes disso, mudanças
// de configuração ficam guardadas e são aplicadas no primeiro gesto.
let gestureSeen = false
let hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden'
let settings = {
  muted: false,
  ambientOn: false,
  ambientVolume: 0,
  effectsOn: false,
  effectsVolume: 0,
}

function getContext() {
  if (!context && AudioContextClass) {
    try {
      context = new AudioContextClass()
    } catch {
      context = null
    }
  }
  return context
}

function resume() {
  if (context && context.state === 'suspended' && !hidden) context.resume().catch(() => {})
}

function wantsAmbient() {
  return webAudioSupported && settings.ambientOn && !settings.muted && !hidden
}

// Vento: ruído filtrado por um passa-faixa que oscila devagar.
function startAmbient(ctx) {
  const seconds = 3
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    // ruído marrom suave, sem estalos na emenda do laço
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = last * 3.5
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 420
  filter.Q.value = 0.7

  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.07
  const lfoDepth = ctx.createGain()
  lfoDepth.gain.value = 220
  lfo.connect(lfoDepth).connect(filter.frequency)

  const gain = ctx.createGain()
  gain.gain.value = 0
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start()
  lfo.start()
  return { source, lfo, gain }
}

function stopAmbient() {
  if (!ambient || !context) return
  const nodes = ambient
  ambient = null
  const now = context.currentTime
  nodes.gain.gain.cancelScheduledValues(now)
  nodes.gain.gain.setTargetAtTime(0, now, 0.15)
  setTimeout(() => {
    try {
      nodes.source.stop()
      nodes.lfo.stop()
    } catch {
      // já parado
    }
    nodes.gain.disconnect()
  }, 600)
}

function sync() {
  if (wantsAmbient()) {
    if (!context && !gestureSeen) return
    const ctx = getContext()
    if (!ctx) return
    resume()
    if (!ambient) ambient = startAmbient(ctx)
    ambient.gain.gain.setTargetAtTime(settings.ambientVolume * 0.35, ctx.currentTime, 0.4)
  } else {
    stopAmbient()
  }
}

export function configureSound(next) {
  settings = { ...settings, ...next }
  sync()
}

// Navegadores só liberam áudio depois de um gesto: chamado no primeiro toque.
export function unlockSound() {
  gestureSeen = true
  if (wantsAmbient()) sync()
  resume()
}

// Para chamar direto no handler de um gesto explícito (ex.: ligar o som
// ambiente em Preferências): cria ou retoma o contexto ainda dentro da
// ativação do usuário e aplica a configuração na hora, sem esperar o
// próximo toque. Não liga nada que a pessoa não tenha escolhido.
export function applySoundFromGesture(next) {
  gestureSeen = true
  settings = { ...settings, ...next }
  const wantsAny = webAudioSupported && !settings.muted && (settings.ambientOn || settings.effectsOn)
  if (wantsAny && !hidden) {
    getContext()
    resume()
  }
  sync()
}

const EFFECTS = {
  correct: [
    [660, 0, 0.14],
    [880, 0.11, 0.2],
  ],
  wrong: [[262, 0, 0.26]],
  register: [
    [523, 0, 0.18],
    [659, 0.12, 0.18],
    [784, 0.24, 0.32],
  ],
}

export function effectsEnabled() {
  return webAudioSupported && settings.effectsOn && !settings.muted
}

export function playEffect(name) {
  const notes = EFFECTS[name]
  if (!notes || !effectsEnabled() || hidden) return
  const ctx = getContext()
  if (!ctx) return
  resume()
  const start = ctx.currentTime + 0.02
  const peak = 0.16 * settings.effectsVolume
  notes.forEach(([frequency, offset, duration]) => {
    const oscillator = ctx.createOscillator()
    oscillator.type = name === 'wrong' ? 'triangle' : 'sine'
    oscillator.frequency.value = frequency
    const gain = ctx.createGain()
    const at = start + offset
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(peak, at + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(at)
    oscillator.stop(at + duration + 0.05)
    oscillator.onended = () => gain.disconnect()
  })
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    hidden = document.visibilityState === 'hidden'
    if (hidden) {
      stopAmbient()
      context?.suspend().catch(() => {})
    } else {
      sync()
    }
  })
}
