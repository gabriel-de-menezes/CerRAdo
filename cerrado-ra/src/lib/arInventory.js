import { COMPILED_TARGET_INDEXES } from './arTarget'
import { modelUrl } from './resources'
import { SPECIES } from './species'

// Ponto de destaque válido: [x, y, z] finitos, no espaço do modelo.
function hotspotOf(animal) {
  const point = animal.hotspot?.point
  if (!Array.isArray(point) || point.length !== 3 || !point.every(Number.isFinite)) return null
  return { point: [...point], label: animal.hotspot.label }
}

// Inventário da câmera: toda carta compilada no .mind atual é reconhecível,
// com ou sem modelo 3D. modelUrl é null quando o GLB ainda não existe em
// public/; nesse caso a cena mostra uma forma neutra, nunca outro animal.
// Lista estável (criada uma vez): a cena de RA não reinicia ao re-renderizar.
export const AR_TARGETS = Object.freeze(
  SPECIES.filter((animal) => COMPILED_TARGET_INDEXES.includes(animal.targetIndex)).map((animal) =>
    Object.freeze({
      index: animal.targetIndex,
      id: animal.id,
      modelUrl: modelUrl(animal),
      hotspot: modelUrl(animal) ? hotspotOf(animal) : null,
    })
  )
)

export const RECOGNIZABLE_IDS = new Set(AR_TARGETS.map((target) => target.id))

export const AR_MODEL_IDS = new Set(
  AR_TARGETS.filter((target) => target.modelUrl).map((target) => target.id)
)

export const RECOGNIZABLE_NAMES = SPECIES.filter((animal) => RECOGNIZABLE_IDS.has(animal.id)).map(
  (animal) => animal.nomeComum.toLowerCase()
)
