import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import quizData from '../data/quiz.json'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

function resultMessage(score, total) {
  if (score === total) return 'Você domina a ficha do lobo-guará.'
  if (score >= total - 1) return 'Quase tudo certo. Releia a ficha para revisar o que faltou.'
  return 'Releia a ficha com calma e tente de novo.'
}

export default function Quiz({ animal, discovered }) {
  const questions = quizData[animal.id] || []
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const questionRef = useRef(null)
  const nextRef = useRef(null)
  const resultRef = useRef(null)
  const lastStep = useRef({ index, finished })

  const question = questions[index]
  const answered = selected !== null
  const isLast = index === questions.length - 1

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
    setSelected(optionIndex)
    if (optionIndex === question.respostaCorreta) setScore((value) => value + 1)
  }

  const next = () => {
    if (isLast) {
      setFinished(true)
      return
    }
    setIndex((value) => value + 1)
    setSelected(null)
  }

  const restart = () => {
    setIndex(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  return (
    <Page back={{ href: '#/ficha', label: 'Ficha' }} variant="narrow">
      <header className="screen-head">
        <PageTitle>Perguntas sobre o {animal.nomeComum.toLowerCase()}</PageTitle>
        {!finished && (
          <p className="lead">
            Todas as respostas estão na <a href="#/ficha">ficha do lobo-guará</a>.
          </p>
        )}
      </header>

      {!finished && question && (
        <section className="quiz" aria-labelledby="quiz-question">
          <p className="quiz__progress">
            Pergunta {index + 1} de {questions.length}
          </p>
          <div className="quiz__steps" aria-hidden="true">
            {questions.map((item, itemIndex) => (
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
            </button>
          )}
        </section>
      )}

      {finished && (
        <section className="quiz-result" aria-labelledby="quiz-result">
          <h2 id="quiz-result" ref={resultRef} tabIndex={-1} className="quiz-result__score">
            Você acertou {score} de {questions.length}.
          </h2>
          <p className="lead">{resultMessage(score, questions.length)}</p>
          {!discovered && (
            <p>Abra o modelo 3D para registrar o lobo-guará no seu álbum de campo.</p>
          )}
          <div className="actions">
            <button type="button" className="button button--primary" onClick={restart}>
              <Icon name="refresh" />
              Refazer as perguntas
            </button>
            {discovered ? (
              <a className="button button--secondary" href="#/album">
                <Icon name="album" />
                Abrir álbum
              </a>
            ) : (
              <a className="button button--secondary" href="#/explorar">
                <Icon name="cube" />
                Explorar em 3D
              </a>
            )}
            <a className="button button--quiet" href="#/ficha">
              Reler a ficha
            </a>
          </div>
        </section>
      )}
    </Page>
  )
}
