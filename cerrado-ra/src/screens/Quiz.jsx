import { useState } from 'react'
import quizQuestions from '../data/quiz.json'

export default function Quiz({ onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [isFinished, setIsFinished] = useState(false)

  const currentQ = quizQuestions[currentIndex]

  const handleSelect = (idx) => {
    if (isAnswered) return
    setSelectedOption(idx)
    setIsAnswered(true)
    if (idx === currentQ.respostaCorreta) {
      setScore((s) => s + 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex((i) => i + 1)
      setSelectedOption(null)
      setIsAnswered(false)
    } else {
      setIsFinished(true)
    }
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setSelectedOption(null)
    setIsAnswered(false)
    setScore(0)
    setIsFinished(false)
  }

  return (
    <div
      style={{
        padding: '24px 20px',
        minHeight: '100vh',
        backgroundColor: 'var(--color-dark-1)',
        backgroundImage: 'radial-gradient(circle at 50% 15%, #383020 0%, var(--color-dark-1) 80%)',
        color: 'var(--text-primary)',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
        }}
      >
        <button
          onClick={onBack}
          className="btn-icon"
          aria-label="Voltar ao menu"
          style={{
            backgroundColor: 'rgba(243, 235, 221, 0.1)',
            border: '1px solid rgba(201, 180, 138, 0.25)',
            color: 'var(--color-light-2)',
            fontSize: '1.2rem',
            width: '42px',
            height: '42px',
          }}
        >
          ←
        </button>

        <div style={{ textAlign: 'center' }}>
          <span
            style={{
              fontSize: '0.7rem',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: 'var(--color-areia)',
              fontWeight: 600,
              display: 'block',
            }}
          >
            DESAFIO DE CONSERVAÇÃO
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: '1.45rem',
              fontFamily: 'var(--font-heading)',
              color: 'var(--color-light-2)',
            }}
          >
            Quiz do Cerrado
          </h1>
        </div>

        <div style={{ width: '42px' }} />
      </header>

      {!isFinished ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Barra de Progresso do Quiz */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-areia)', marginBottom: '6px' }}>
              <span>Pergunta {currentIndex + 1} de {quizQuestions.length}</span>
              <span style={{ color: 'var(--color-dourado)', fontWeight: 600 }}>Pontos: {score}</span>
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                backgroundColor: 'rgba(42, 36, 24, 0.8)',
                borderRadius: '3px',
                overflow: 'hidden',
                border: '1px solid rgba(201, 180, 138, 0.2)',
              }}
            >
              <div
                style={{
                  width: `${((currentIndex + 1) / quizQuestions.length) * 100}%`,
                  height: '100%',
                  backgroundColor: 'var(--color-dourado)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {/* Enunciado da Pergunta */}
          <div
            className="card-glass"
            style={{
              padding: '20px',
              marginBottom: '16px',
              border: '1px solid rgba(217, 163, 43, 0.3)',
            }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.18rem',
                lineHeight: 1.45,
                margin: 0,
                color: 'var(--color-light-2)',
              }}
            >
              {currentQ.pergunta}
            </h2>
          </div>

          {/* Opções de Resposta */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
            {currentQ.opcoes.map((opcao, idx) => {
              let bg = 'var(--surface-card)'
              let borderColor = 'rgba(201, 180, 138, 0.25)'
              let icon = null

              if (isAnswered) {
                if (idx === currentQ.respostaCorreta) {
                  bg = 'var(--color-verde-folha)'
                  borderColor = 'var(--color-verde-folha)'
                  icon = '✓ '
                } else if (idx === selectedOption) {
                  bg = 'var(--color-terracota)'
                  borderColor = 'var(--color-terracota)'
                  icon = '✕ '
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className="btn"
                  style={{
                    padding: '14px 16px',
                    borderRadius: '12px',
                    border: `1.5px solid ${borderColor}`,
                    backgroundColor: bg,
                    color: 'var(--color-light-1)',
                    textAlign: 'left',
                    fontSize: '0.95rem',
                    cursor: isAnswered ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    gap: '10px',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(255,255,255,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {icon || String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opcao}</span>
                </button>
              )
            })}
          </div>

          {/* Card explicativo pós-resposta */}
          {isAnswered && (
            <div
              style={{
                marginTop: '16px',
                padding: '14px 16px',
                backgroundColor: 'rgba(47, 58, 34, 0.9)',
                border: '1px solid rgba(107, 122, 58, 0.5)',
                borderRadius: '12px',
                fontSize: '0.88rem',
                lineHeight: 1.45,
                color: 'var(--color-light-2)',
              }}
            >
              <strong style={{ color: 'var(--color-dourado)', display: 'block', marginBottom: '4px' }}>
                💡 Você sabia?
              </strong>
              {currentQ.explicacao}
            </div>
          )}

          {/* Botão de Avanço */}
          {isAnswered && (
            <button
              onClick={handleNext}
              className="btn btn-primary"
              style={{
                marginTop: '20px',
                padding: '14px',
                fontSize: '1rem',
                fontWeight: 700,
              }}
            >
              {currentIndex === quizQuestions.length - 1 ? 'Concluir e Ver Resultado' : 'Próxima Pergunta →'}
            </button>
          )}
        </div>
      ) : (
        /* Tela de Resultado Final — Slide 8 */
        <div
          className="card-glass"
          style={{
            margin: 'auto 0',
            padding: '36px 20px',
            textAlign: 'center',
            border: '1px solid rgba(217, 163, 43, 0.4)',
            backgroundColor: 'var(--surface-card)',
          }}
        >
          <div style={{ fontSize: '4.5rem', marginBottom: '16px' }}>🏆</div>

          <span
            className="badge badge-gold"
            style={{ fontSize: '0.75rem', marginBottom: '12px', display: 'inline-block' }}
          >
            DESAFIO CONCLUÍDO
          </span>

          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.8rem',
              color: 'var(--color-light-2)',
              margin: '0 0 12px',
            }}
          >
            {score === quizQuestions.length ? 'Guardião do Cerrado!' : 'Bom Trabalho!'}
          </h2>

          <p style={{ fontSize: '1.25rem', color: 'var(--color-dourado)', fontWeight: 700, margin: '0 0 20px' }}>
            Você acertou {score} de {quizQuestions.length} perguntas
          </p>

          {/* Mensagem de Conservação — Slide 8 da apresentação */}
          <div
            style={{
              padding: '16px',
              backgroundColor: 'rgba(166, 70, 31, 0.15)',
              border: '1px solid rgba(166, 70, 31, 0.4)',
              borderRadius: '12px',
              marginBottom: '28px',
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.1rem',
                fontStyle: 'italic',
                color: 'var(--color-light-2)',
                margin: 0,
              }}
            >
              “Conhecer a fauna para preservar o Cerrado.”
            </p>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-areia)', marginTop: '6px', display: 'block' }}>
              A biodiversidade do Cerrado depende da nossa atenção e preservação.
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button
              onClick={handleRestart}
              className="btn btn-primary"
              style={{ padding: '14px', fontSize: '1rem', fontWeight: 700 }}
            >
              🔄 Jogar Novamente
            </button>
            <button
              onClick={onBack}
              className="btn btn-ghost"
              style={{ padding: '12px', fontSize: '0.95rem' }}
            >
              ← Voltar ao Menu
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
