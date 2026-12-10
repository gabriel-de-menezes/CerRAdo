// Todos os textos que o app lê em voz alta saem daqui ou de animals.json.
// Mantê-los juntos permite que `npm run narracoes` gere os áudios de cada
// trecho (veja scripts/gerar-narracoes.mjs e src/lib/narrationCatalog.js).
import { PASS_SCORE, QUIZ_LENGTH } from '../hooks/useProgress'
import { SPECIES_TOTAL, speciesSheet, speciesSummary } from './species'

// --- Lobito ----------------------------------------------------------------

export const ONBOARDING_STEPS = [
  {
    pose: 'wave',
    text: 'Oi! Eu sou o Lobito, um lobo-guará, e vou ser o seu guia neste safari pelo Cerrado.',
  },
  {
    pose: 'point',
    text: 'A trilha mostra os dez animais do safari. Toque em um deles para começar a lição.',
  },
  {
    pose: 'think',
    text: 'Na lição, você gira o animal em 3D e descobre curiosidades. Depois vem o desafio: acerte 3 de 5 perguntas para ganhar a figurinha do álbum.',
  },
  {
    pose: 'binoculars',
    text: 'Tem as cartas impressas? Abra a câmera, aponte para uma carta e veja o bicho aparecer em cima da mesa!',
  },
  {
    pose: 'celebrate',
    text: 'Pronto! Bora começar a aventura?',
  },
]

export const HELP_TALK = 'Quer que eu explique tudo de novo? É rapidinho!'

export const CAMERA_TALK =
  'Coloque a carta retinha num lugar bem claro e aponte o celular para ela. Eu fico de olho com o binóculo! Lembre: a figurinha do álbum você ganha no desafio.'

// Falas do Lobito na lição.
export const LESSON_TALK = {
  intro: 'Arraste o modelo para girar o bicho e use dois dedos para chegar pertinho. Quando quiser, toque em Continuar.',
  observe: 'Pegue o binóculo! Use os botões para ver o bicho de lado e de frente.',
  challenge: 'Você chegou ao fim da lição. Agora é com você: acerte 3 de 5 perguntas e a figurinha vai para o álbum!',
}

// Fala do Lobito na trilha, conforme o progresso.
export function trailTalk(count, next) {
  if (!next) {
    return {
      pose: 'celebrate',
      text: `Uau! Você completou o safari e colou as ${SPECIES_TOTAL} figurinhas. Que tal tentar 3 estrelas em todos?`,
    }
  }
  if (count === 0) {
    return {
      pose: 'point',
      text: `Primeira parada: ${next.nomeComum}. Toque nela na trilha para começar a lição!`,
    }
  }
  return {
    pose: 'wave',
    text: `Mandou bem! Você já tem ${count} de ${SPECIES_TOTAL} figurinhas. Próxima parada: ${next.nomeComum}.`,
  }
}

// Fala do Lobito no fim do desafio.
export function resultText(result) {
  const score = `Você acertou ${result.correct} de ${QUIZ_LENGTH}.`
  if (!result.passed) {
    return `${score} Com ${PASS_SCORE} acertos a figurinha é sua. Que tal tentar de novo?`
  }
  if (result.newSticker) return `${score} A figurinha já está colada no seu álbum.`
  if (result.improved) return `${score} Você ganhou mais estrelas!`
  return score
}

// --- Lição -----------------------------------------------------------------

// Passos da lição: apresentação, "Repare bem" (com as vistas do modelo),
// as seções da ficha, um por vez, e o convite para o desafio no fim.
export function lessonSteps(animal) {
  const steps = [{ kind: 'intro', titulo: `Conheça: ${animal.nomeComum}` }]
  if (animal.observar?.length || animal.hotspot) steps.push({ kind: 'observe', titulo: 'Repare bem' })
  speciesSheet(animal).forEach((section) =>
    steps.push({ kind: 'section', titulo: section.titulo, texto: section.texto })
  )
  steps.push({ kind: 'challenge', titulo: 'Hora do desafio!' })
  return steps
}

// Trechos lidos em voz alta em cada passo da lição.
export function stepSegments(animal, step) {
  switch (step.kind) {
    case 'intro':
      return [`${animal.nomeComum}.`, speciesSummary(animal)]
    case 'observe':
      return [
        ...(animal.observar || []).map((item) => `${item.titulo}. ${item.texto}`),
        animal.hotspot ? `${animal.hotspot.label}. ${animal.hotspot.info}` : '',
      ].filter(Boolean)
    case 'section':
      return [`${step.titulo}. ${step.texto}`]
    case 'challenge':
      return [LESSON_TALK.challenge]
    default:
      return []
  }
}
