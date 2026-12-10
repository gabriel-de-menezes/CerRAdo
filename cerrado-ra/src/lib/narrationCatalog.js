// Lista de tudo o que o app pode ler em voz alta, para gerar os áudios
// (npm run narracoes). Não é importado pelo app.
import { PASS_SCORE, QUIZ_LENGTH } from '../hooks/useProgress'
import {
  CAMERA_TALK,
  HELP_TALK,
  lessonSteps,
  ONBOARDING_STEPS,
  resultText,
  stepSegments,
  trailTalk,
} from './falas'
import { splitSentences } from './narrationKey'
import { narrationSegments, SPECIES, SPECIES_TOTAL } from './species'

export function narrationCatalog() {
  const whole = []
  const bySentence = []

  // Trechos fixos: um áudio por trecho, com a entonação inteira.
  SPECIES.forEach((animal) => {
    whole.push(...narrationSegments(animal))
    lessonSteps(animal).forEach((step) => whole.push(...stepSegments(animal, step)))
  })
  ONBOARDING_STEPS.forEach((step) => whole.push(step.text))
  whole.push(HELP_TALK, CAMERA_TALK)

  // Falas montadas: um áudio por frase, que o app encadeia.
  whole.push(trailTalk(SPECIES_TOTAL, null).text)
  SPECIES.forEach((next) => {
    for (let count = 0; count < SPECIES_TOTAL; count++) {
      bySentence.push(trailTalk(count, next).text)
    }
  })
  for (let correct = 0; correct <= QUIZ_LENGTH; correct++) {
    const passed = correct >= PASS_SCORE
    ;[
      { newSticker: true, improved: true },
      { newSticker: false, improved: true },
      { newSticker: false, improved: false },
    ].forEach((flags) => bySentence.push(resultText({ correct, passed, ...flags })))
  }

  const texts = [...whole, ...bySentence.flatMap(splitSentences)]
  return [...new Set(texts.filter(Boolean))]
}
