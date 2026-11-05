import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import quizData from '../data/quiz.json'
import { playEffect } from '../lib/soundscape'
import { getSpecies, SPECIES, speciesHref } from '../lib/species'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

// Uma pergunta por espécie, na ordem das cartas.
const QUESTIONS = SPECIES.map((animal) =>
  quizData.find((question) => question.especie === animal.id)
).filter(
  (question) =>
    question &&
    Array.isArray(question.opcoes) &&
    question.respostaCorreta >= 0 &&
    question.respostaCorreta < question.opcoes.length
)

const VULNERABLE = SPECIES.filter((animal) => /vulnerável/i.test(animal.statusConservacao))

function resultMessage(score, total) {
  if (score === total) return 'Você acertou tudo. As fichas não têm segredo para você.'
  if (score >= total - 1) return 'Quase tudo certo. Vale reler a ficha da pergunta que faltou.'
  return 'Releia as fichas com calma e tente de novo quando quiser.'
}

export default function Quiz() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [finished, setFinished] = useState(false)
  const questionRef = useRef(null)
  const nextRef = useRef(null)
  const resultRef = useRef(null)
  const lastStep = useRef({ index, finished })

  const total = QUESTIONS.length
  const question = QUESTIONS[index]
  const animal = question ? getSpecies(question.especie) : null
  const selected = answers[index] ?? null
  const answered = selected !== null
  const isLast = index === total - 1
  const score = answers.filter((answer, i) => answer === QUESTIONS[i].respostaCorreta).length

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
      const next = [...previous]
      next[index] = optionIndex
      return next
    })
    playEffect(optionIndex === question.respostaCorreta ? 'correct' : 'wrong')
  }

  const next = () => {
    if (isLast) setFinished(true)
    else setIndex((value) => value + 1)
  }

  const restart = () => {
    setIndex(0)
    setAnswers([])
    setFinished(false)
  }

  return (
    <Page variant="narrow">
      <header className="screen-head">
        <p className="kicker">Quiz final</p>
        <PageTitle>Cinco perguntas, cinco animais</PageTitle>
        {!finished && (
          <p className="lead">
            Uma pergunta sobre cada animal do guia. As respostas estão nas fichas, e você não
            precisa ter completado o álbum.
          </p>
        )}
      </header>

      {!finished && question && (
        <section className="quiz" aria-labelledby="quiz-question">
          <p className="quiz__progress">
            Pergunta {index + 1} de {total} · {animal?.nomeComum}
          </p>
          <div className="quiz__steps" aria-hidden="true">
            {QUESTIONS.map((item, itemIndex) => (
              <span
                key={item.id}
                className={itemIndex < index ? 'is-done' : itemIndex === index ? 'is-current' : ''}
              />
            ))}
          </div>
          <h2 id="quiz-question" ref={questionRef} tabIndex={-1} className="quiz__question">
            {question.pergunta}
          </h2>

          <ul className="quiz__options" aria-label="Opções de resposta">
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
                    <span className="option__letter" aria-hidden="true">
                      {LETTERS[optionIndex]}
                    </span>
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
                <p className="feedback__title">
                  {selected === question.respostaCorreta
                    ? 'Correto.'
                    : `Não é essa. A resposta certa é: ${question.opcoes[question.respostaCorreta]}.`}
                </p>
                <p>{question.explicacao}</p>
              </div>
            )}
          </div>

          {answered && (
            <button ref={nextRef} type="button" className="button button--primary" onClick={next}>
              {isLast ? 'Ver resultado' : 'Próxima pergunta'}
              <Icon name="arrow" />
            </button>
          )}
        </section>
      )}

      {finished && (
        <section className="quiz-result" aria-labelledby="quiz-result">
          <h2 id="quiz-result" ref={resultRef} tabIndex={-1} className="quiz-result__score">
            Você acertou {score} de {total}.
          </h2>
          <p className="lead">{resultMessage(score, total)}</p>

          <div className="quiz-result__conservation">
            <h3 className="section-title">E a conservação?</h3>
            <p>
              {VULNERABLE.length} dos {SPECIES.length} animais do guia aparecem como vulneráveis
              nas fichas. Conhecer cada um é o primeiro passo para proteger o Cerrado.
            </p>
            <ul className="status-list">
              {QUESTIONS.map((item, itemIndex) => {
                const species = getSpecies(item.especie)
                const right = answers[itemIndex] === item.respostaCorreta
                return (
                  <li key={item.id}>
                    <a href={speciesHref('ficha', species.id)}>{species.nomeComum}</a>
                    <span className="status-list__status">{species.statusConservacao}</span>
                    <span className="status-list__answer">
                      {right ? 'Você acertou' : 'Reveja a ficha'}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="actions">
            <button type="button" className="button button--primary" onClick={restart}>
              <Icon name="refresh" />
              Refazer o quiz
            </button>
            <a className="button button--secondary" href="#/album">
              <Icon name="album" />
              Abrir álbum
            </a>
          </div>
        </section>
      )}
    </Page>
  )
}
