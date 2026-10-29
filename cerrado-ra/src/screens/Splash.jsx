import { useEffect } from 'react'

export default function Splash({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish()
    }, 2800)
    return () => clearTimeout(timer)
  }, [onFinish])

  return (
    <div
      onClick={onFinish}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: '100vh',
        background: 'radial-gradient(circle at 50% 35%, #3d3423 0%, var(--color-dark-1) 65%, #18140e 100%)',
        color: 'var(--text-primary)',
        textAlign: 'center',
        padding: '40px 24px 32px',
        boxSizing: 'border-box',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Detalhe decorativo no topo — Slide 1 */}
      <div style={{ width: '100%', maxWidth: '420px', marginTop: '16px' }}>
        <p
          style={{
            fontSize: '0.72rem',
            letterSpacing: '3px',
            textTransform: 'uppercase',
            color: 'var(--color-areia)',
            margin: 0,
            fontWeight: 600,
          }}
        >
          PROJETO APLICADO V · REALIDADE VIRTUAL E AUMENTADA
        </p>
        <div
          style={{
            width: '40px',
            height: '2px',
            backgroundColor: 'var(--color-dourado)',
            margin: '12px auto 0',
            opacity: 0.8,
          }}
        />
      </div>

      {/* Bloco central do Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: 'auto 0' }}>
        <div
          style={{
            fontSize: '3.8rem',
            marginBottom: '16px',
            filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))',
          }}
        >
          🐆
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '3.4rem',
            margin: '0 0 10px',
            letterSpacing: '2px',
            color: 'var(--color-light-2)',
            textShadow: '0 4px 16px rgba(0,0,0,0.5)',
          }}
        >
          Cer<span style={{ color: 'var(--color-dourado)' }}>RA</span>do
        </h1>

        <p
          style={{
            fontSize: '1.2rem',
            maxWidth: '340px',
            margin: '0 0 16px',
            color: 'var(--color-light-2)',
            lineHeight: 1.4,
            fontWeight: 400,
            opacity: 0.95,
          }}
        >
          Fauna do Cerrado Brasileiro em Realidade Aumentada
        </p>

        <span
          className="badge badge-terracota"
          style={{
            marginTop: '8px',
            fontSize: '0.8rem',
            letterSpacing: '0.5px',
            padding: '6px 14px',
          }}
        >
          Proposta de projeto · pré-produção
        </span>
      </div>

      {/* Rodapé institucional — Slide 1 */}
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          fontSize: '0.8rem',
          color: 'var(--color-areia)',
          borderTop: '1px solid rgba(201, 180, 138, 0.25)',
          paddingTop: '20px',
        }}
      >
        <p style={{ margin: 0, color: 'var(--color-light-2)', fontWeight: 500, lineHeight: 1.4 }}>
          Gabriel de Menezes Paulino · Isaac Joaquim Barbosa Andrade · João Victor Rikio Enomoto
        </p>
        <p style={{ margin: 0, opacity: 0.8, fontSize: '0.75rem' }}>
          UnDF · Profa. Cíntia da Costa Souza · 2026.2
        </p>
        <span style={{ fontSize: '0.7rem', color: 'var(--color-dourado)', marginTop: '4px' }}>
          Toque em qualquer lugar para continuar →
        </span>
      </div>
    </div>
  )
}
