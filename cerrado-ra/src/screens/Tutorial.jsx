import { useState } from 'react'

export default function Tutorial({ onComplete }) {
  const [step, setStep] = useState(0)

  const steps = [
    {
      number: 1,
      title: 'Abrir o link',
      subtitle: 'Acesso instantâneo',
      description: 'No navegador do celular, sem precisar baixar ou instalar nenhum aplicativo das lojas.',
      icon: '🌐',
      tag: 'WebAR no navegador',
    },
    {
      number: 2,
      title: 'Apontar para a carta',
      subtitle: 'Reconhecimento visual',
      description: 'A câmera do celular reconhece a ilustração da carta impressa com tecnologia MindAR em tempo real.',
      icon: '🃏',
      tag: 'Carta reconhecida',
    },
    {
      number: 3,
      title: 'Explorar o animal',
      subtitle: 'Interação e curiosidades',
      description: 'O modelo 3D aparece ancorado sobre a carta. Você pode girar com um dedo, aproximar com pinça e tocar nos pontos interativos para ouvir a narração.',
      icon: '✨',
      tag: 'Ponto interativo & narração',
    },
  ]

  const nextStep = () => {
    if (step < steps.length - 1) {
      setStep(step + 1)
    } else {
      onComplete()
    }
  }

  const currentItem = steps[step]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '100vh',
        padding: '36px 24px 28px',
        boxSizing: 'border-box',
        backgroundColor: 'var(--color-dark-1)',
        backgroundImage: 'radial-gradient(circle at 50% 20%, #3a3222 0%, var(--color-dark-1) 80%)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Top Header — Slide 3 */}
      <div style={{ textAlign: 'center' }}>
        <span
          className="badge badge-gold"
          style={{
            fontSize: '0.72rem',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            marginBottom: '12px',
            display: 'inline-block',
          }}
        >
          CONCEITO DA EXPERIÊNCIA
        </span>

        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '2rem',
            margin: '0 0 8px',
            color: 'var(--color-light-2)',
          }}
        >
          Como vai funcionar?
        </h1>

        {/* Stepper visual 1 - 2 - 3 dos slides */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '20px',
          }}
        >
          {steps.map((s, idx) => (
            <div key={s.number} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                onClick={() => setStep(idx)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  fontFamily: 'var(--font-heading)',
                  backgroundColor:
                    idx === step
                      ? 'var(--color-terracota)'
                      : idx < step
                      ? 'var(--color-verde-folha)'
                      : 'rgba(201, 180, 138, 0.2)',
                  color: 'var(--color-light-1)',
                  cursor: 'pointer',
                  border: idx === step ? '2px solid var(--color-dourado)' : 'none',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {s.number}
              </div>
              {idx < steps.length - 1 && (
                <div
                  style={{
                    width: '30px',
                    height: '2px',
                    backgroundColor: idx < step ? 'var(--color-verde-folha)' : 'rgba(201, 180, 138, 0.25)',
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Card Central com os detalhes do passo — Slide 3 */}
      <div
        className="card-glass"
        style={{
          margin: '20px 0',
          padding: '28px 22px',
          textAlign: 'center',
          border: '1px solid rgba(217, 163, 43, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: 'var(--surface-card)',
        }}
      >
        <div
          style={{
            fontSize: '4rem',
            marginBottom: '16px',
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
          }}
        >
          {currentItem.icon}
        </div>

        <span
          className="badge badge-green"
          style={{
            fontSize: '0.75rem',
            marginBottom: '10px',
          }}
        >
          {currentItem.tag}
        </span>

        <h2
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.45rem',
            color: 'var(--color-dourado)',
            margin: '0 0 10px',
          }}
        >
          {currentItem.number}. {currentItem.title}
        </h2>

        <p
          style={{
            fontSize: '0.98rem',
            lineHeight: 1.55,
            color: 'var(--color-light-2)',
            margin: '0 0 14px',
            maxWidth: '300px',
          }}
        >
          {currentItem.description}
        </p>

        {currentItem.number === 3 && (
          <div
            style={{
              fontSize: '0.8rem',
              backgroundColor: 'rgba(166, 70, 31, 0.15)',
              border: '1px solid rgba(166, 70, 31, 0.4)',
              color: 'var(--color-areia)',
              padding: '8px 12px',
              borderRadius: '8px',
              marginTop: '6px',
            }}
          >
            📌 <em>O animal fica sempre ancorado na carta reconhecida.</em>
          </div>
        )}
      </div>

      {/* Controles de navegação */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '20px',
          }}
        >
          {steps.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === step ? '20px' : '8px',
                height: '8px',
                borderRadius: '4px',
                backgroundColor: i === step ? 'var(--color-dourado)' : 'rgba(201, 180, 138, 0.25)',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="btn btn-ghost"
              style={{ flex: 1, padding: '14px' }}
            >
              ← Voltar
            </button>
          )}

          <button
            onClick={nextStep}
            className="btn btn-primary"
            style={{
              flex: 2,
              padding: '14px',
              fontSize: '1.05rem',
              fontWeight: 700,
            }}
          >
            {step === steps.length - 1 ? 'Iniciar Experiência 🚀' : 'Continuar →'}
          </button>
        </div>
      </div>
    </div>
  )
}
