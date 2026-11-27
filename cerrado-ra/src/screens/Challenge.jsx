import { useEffect, useRef, useState } from 'react'
import Confetti from '../components/Confetti'
import Guide from '../components/Guide'
import Icon from '../components/Icon'
import Lobito from '../components/Lobito'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import Stars from '../components/Stars'
import quizData from '../data/quiz.json'
import { PASS_SCORE, QUIZ_LENGTH } from '../hooks/useProgress'
import { playEffect } from '../lib/soundscape'
import { SPECIES, speciesHref } from '../lib/species'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

function isValid(question) {
  return (
    Array.isArray(question.opcoes) &&
    question.respostaCorreta >= 0 &&
    question.respostaCorreta < question.opcoes.length
  )
}

// Embaralha as opções das perguntas de escolha a cada tentativa, para quem
// refaz o desafio não decorar a letra. Verdadeiro/Falso fica na ordem.
function prepare(animalId) {
  return quizData
    .filter((question) => question.especie === animalId && isValid(question))
    .slice(0, QUIZ_LENGTH)
    .map((question) => {
      if (question.tipo === 'vf') return question
      const order = question.opcoes.map((_, index) => index)
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[order[i], order[j]] = [order[j], order[i]]
      }
      return {
        ...question,
        opcoes: order.map((index) => question.opcoes[index]),
        respostaCorreta: order.indexOf(question.respostaCorreta),
      }
    })
}

function nextInTrail(animal) {
  const index = SPECIES.indexOf(animal)
  return SPECIES[index + 1] || null
}

function resultTitle(result) {
  if (!result.passed) return 'Quase lá!'
  if (result.newSticker) return 'Figurinha liberada!'
  if (result.stars === 3) return 'Gabaritou!'
  return 'Mandou bem!'
}

function resultText(result) {
  const score = `Você acertou ${result.correct} de ${QUIZ_LENGTH}.`
  if (!result.passed) {
    return `${score} Com ${PASS_SCORE} acertos a figurinha é sua. Que tal tentar de novo?`
  }
  if (result.newSticker) return `${score} A figurinha já está colada no seu álbum.`
  if (result.improved) return `${score} Você ganhou mais estrelas!`
  return score
}

// Desafio de um animal: 5 perguntas, 3 acertos liberam a figurinha.
// onFinish(acertos) grava o resultado e devolve { passed, stars, newSticker, improved }.
export default function Challenge({ animal, stars, onFinish, preferences }) {
  const [questions, setQuestions] = useState(() => prepare(animal.id))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  const questionRef = useRef(null)
  const nextRef = useRef(null)
  const resultRef = useRef(null)
  const lastStep = useRef({ index, finished: false })

  const finished = result !== null
  const total = questions.length
  const question = questions[index]
  const selected = answers[index] ?? null
  const answered = selected !== null
  const isLast = index === total - 1
  const next = nextInTrail(animal)

  useEffect(() => {
    if (answered) nextRef.current?.focus()
  }, [answered])

  useEffect(() => {
    // Move o foco só quando a etapa muda de fato (não na montagem).
    const previous = lastStep.current
    if (previous.index === index && previous.finished === finished) return
    lastStep.current = { index, finished }
    if (finished) resultRef.current?.focus()
    else questionRef.current?.focus()
  }, [index, finished])

  const choose = (optionIndex) => {
    if (answered) return
    setAnswers((previous) => {
      const updated = [...previous]
      updated[index] = optionIndex
      return updated
    })
    playEffect(optionIndex === question.respostaCorreta ? 'correct' : 'wrong')
  }

  const advance = () => {
    if (!isLast) {
      setIndex((value) => value + 1)
      return
    }
    const correct = answers.filter((answer, i) => answer === questions[i].respostaCorreta).length
    const outcome = onFinish(correct)
    if (outcome?.newSticker) playEffect('register')
    else if (outcome?.passed) playEffect('correct')
    setResult(outcome ?? { correct, passed: false, stars: 0, newSticker: false, improved: false })
  }

  const restart = () => {
    setQuestions(prepare(animal.id))
    setIndex(0)
    setAnswers([])
    setResult(null)
  }

  if (total === 0) {
    return (
      <Page back={{ href: speciesHref('ficha', animal.id), label: animal.nomeComum }} variant="narrow">
        <header className="screen-head">
          <PageTitle>Desafio: {animal.nomeComum}</PageTitle>
          <p className="lead">As perguntas deste animal ainda estão sendo preparadas.</p>
        </header>
      </Page>
    )
  }

  return (
    <Page back={{ href: speciesHref('ficha', animal.id), label: animal.nomeComum }} variant="narrow">
      <header className="screen-head challenge-head">
        <PageTitle>Desafio: {animal.nomeComum}</PageTitle>
        {!finished && (
          <p className="lead">
            Acerte {PASS_SCORE} de {total} para ganhar a figurinha.
            {stars > 0 && (
              <>
                {' '}
                Seu recorde: <Stars count={stars} size={18} />
              </>
            )}
          </p>
        )}
      </header>

      {!finished && question && (
        <section className="quiz" aria-labelledby="quiz-question">
          <p className="quiz__progress">
            Pergunta {index + 1} de {total}
            {question.tipo === 'vf' && ' · Verdadeiro ou falso?'}
          </p>
          <div className="quiz__steps" aria-hidden="true">
            {questions.map((item, itemIndex) => {
              let state = ''
              if (itemIndex === index) state = 'is-current'
              else if (itemIndex < index) {
                state = answers[itemIndex] === item.respostaCorreta ? 'is-done' : 'is-missed'
              }
              return <span key={item.id} className={state} />
            })}
          </div>
          <h2 id="quiz-question" ref={questionRef} tabIndex={-1} className="quiz__question">
            {question.pergunta}
          </h2>

          <ul
            className={question.tipo === 'vf' ? 'quiz__options quiz__options--vf' : 'quiz__options'}
            aria-label="Opções de resposta"
          >
            {question.opcoes.map((option, optionIndex) => {
              const isCorrect = optionIndex === question.respostaCorreta
              const isChosen = optionIndex === selected
              let state = ''
              if (answered && isCorrect) state = 'is-correct'
              else if (answered && isChosen) state = 'is-wrong'
              return (
                <li key={option}>
                  <button
                    type="button"
                    className={`option ${state}`}
                    onClick={() => choose(optionIndex)}
                    aria-disabled={answered}
                  >
                    {question.tipo !== 'vf' && (
                      <span className="option__letter" aria-hidden="true">
                        {LETTERS[optionIndex]}
                      </span>
                    )}
                    <span className="option__text">{option}</span>
                    {state === 'is-correct' && (
                      <span className="option__mark">
                        <Icon name="check" size={20} />
                        <span className="visually-hidden">resposta correta</span>
                      </span>
                    )}
                    {state === 'is-wrong' && (
                      <span className="option__mark">
                        <Icon name="close" size={20} />
                        <span className="visually-hidden">sua resposta</span>
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="quiz__feedback" role="status">
            {answered && (
              <div
                className={`feedback ${selected === question.respostaCorreta ? 'feedback--right' : 'feedback--wrong'}`}
              >
                <Lobito
                  pose={selected === question.respostaCorreta ? 'celebrate' : 'think'}
                  size={56}
                  className="feedback__lobito"
                />
                <div>
                  <p className="feedback__title">
                    {selected === question.respostaCorreta
                      ? 'Acertou!'
                      : `Quase! A resposta certa é: ${question.opcoes[question.respostaCorreta]}.`}
                  </p>
                  <p>{question.explicacao}</p>
                </div>
              </div>
            )}
          </div>

          {answered && (
            <button ref={nextRef} type="button" className="button button--primary" onClick={advance}>
              {isLast ? 'Ver resultado' : 'Próxima pergunta'}
              <Icon name="arrow" />
            </button>
          )}
        </section>
      )}

      {finished && (
        <section
          className={result.passed ? 'challenge-result is-passed' : 'challenge-result'}
          aria-labelledby="challenge-result"
        >
          {result.newSticker && <Confetti />}
          {result.passed && (
            <div className={result.newSticker ? 'sticker sticker--new' : 'sticker'}>
              <Plate animal={animal} decorative />
            </div>
          )}
          <h2 id="challenge-result" ref={resultRef} tabIndex={-1} className="challenge-result__title">
            {resultTitle(result)}
          </h2>
          {result.passed && <Stars count={result.stars} size={32} className="challenge-result__stars" />}
          <Guide
            pose={result.passed ? 'celebrate' : 'think'}
            say={resultText(result)}
            preferences={preferences}
            className="challenge-result__guide"
          >
            <p>{resultText(result)}</p>
          </Guide>

          {result.passed ? (
            <div className="actions">
              {next ? (
                <a className="button button--primary" href={speciesHref('ficha', next.id)}>
                  Próximo animal: {next.nomeComum}
                  <Icon name="arrow" />
                </a>
              ) : (
                <a className="button button--primary" href="#/album">
                  <Icon name="album" />
                  Ver meu álbum
                </a>
              )}
              {result.stars < 3 && (
                <button type="button" className="button button--secondary" onClick={restart}>
                  <Icon name="refresh" />
                  Tentar 3 estrelas
                </button>
              )}
              {next && (
                <a className="button button--quiet" href="#/album">
                  Ver meu álbum
                </a>
              )}
            </div>
          ) : (
            <div className="actions">
              <button type="button" className="button button--primary" onClick={restart}>
                <Icon name="refresh" />
                Tentar de novo
              </button>
              <a className="button button--secondary" href={speciesHref('ficha', animal.id)}>
                <Icon name="book" />
                Rever a lição
              </a>
            </div>
          )}
        </section>
      )}
    </Page>
  )
}
