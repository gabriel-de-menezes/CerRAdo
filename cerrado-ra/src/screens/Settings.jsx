import { useState } from 'react'

export default function Settings({
  onBack,
  musicVolume,
  setMusicVolume,
  sfxVolume,
  setSfxVolume,
  isMuted,
  setIsMuted,
}) {
  const [fontSize, setFontSize] = useState('medium') // small, medium, large
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true)

  return (
    <div
      style={{
        padding: '24px 20px',
        minHeight: '100vh',
        backgroundColor: 'var(--color-dark-1)',
        backgroundImage: 'radial-gradient(circle at 50% 10%, #383020 0%, var(--color-dark-1) 80%)',
        color: 'var(--text-primary)',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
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
            PREFERÊNCIAS DO APLICATIVO
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: '1.45rem',
              fontFamily: 'var(--font-heading)',
              color: 'var(--color-light-2)',
            }}
          >
            Configurações
          </h1>
        </div>

        <div style={{ width: '42px' }} />
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '480px', margin: '0 auto' }}>
        {/* Seção Áudio */}
        <section
          className="card-glass"
          style={{
            padding: '20px',
            border: '1px solid rgba(201, 180, 138, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <span style={{ fontSize: '1.2rem' }}>🔊</span>
            <h2
              style={{
                fontSize: '1.1rem',
                fontFamily: 'var(--font-heading)',
                margin: 0,
                color: 'var(--color-dourado)',
              }}
            >
              Áudio e Narração
            </h2>
          </div>

          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-light-2)' }}>Volume da Música</span>
              <span style={{ color: 'var(--color-dourado)', fontWeight: 600 }}>{Math.round(musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={musicVolume}
              onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
              style={{
                width: '100%',
                accentColor: 'var(--color-terracota)',
                cursor: 'pointer',
              }}
            />
          </div>

          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-light-2)' }}>Volume dos Efeitos e Sons</span>
              <span style={{ color: 'var(--color-dourado)', fontWeight: 600 }}>{Math.round(sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={sfxVolume}
              onChange={(e) => setSfxVolume(parseFloat(e.target.value))}
              style={{
                width: '100%',
                accentColor: 'var(--color-terracota)',
                cursor: 'pointer',
              }}
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              cursor: 'pointer',
              paddingTop: '8px',
              borderTop: '1px solid rgba(201, 180, 138, 0.15)',
              fontSize: '0.9rem',
              color: 'var(--color-light-2)',
            }}
          >
            <input
              type="checkbox"
              checked={isMuted}
              onChange={(e) => setIsMuted(e.target.checked)}
              style={{
                width: '18px',
                height: '18px',
                accentColor: 'var(--color-terracota)',
                cursor: 'pointer',
              }}
            />
            <span>Silenciar todos os áudios e narrações</span>
          </label>
        </section>

        {/* Seção Acessibilidade */}
        <section
          className="card-glass"
          style={{
            padding: '20px',
            border: '1px solid rgba(201, 180, 138, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <span style={{ fontSize: '1.2rem' }}>👁️</span>
            <h2
              style={{
                fontSize: '1.1rem',
                fontFamily: 'var(--font-heading)',
                margin: 0,
                color: 'var(--color-dourado)',
              }}
            >
              Acessibilidade & Leitura
            </h2>
          </div>

          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-light-2)' }}>
              Tamanho do Texto:
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { label: 'Pequena', val: 'small' },
                { label: 'Padrão', val: 'medium' },
                { label: 'Grande', val: 'large' },
              ].map(({ label, val }) => (
                <button
                  key={val}
                  onClick={() => setFontSize(val)}
                  style={{
                    flex: 1,
                    padding: '10px 8px',
                    borderRadius: '8px',
                    border: fontSize === val ? '1.5px solid var(--color-dourado)' : '1px solid rgba(201, 180, 138, 0.2)',
                    backgroundColor: fontSize === val ? 'var(--color-terracota)' : 'rgba(42, 36, 24, 0.6)',
                    color: 'var(--color-light-1)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              cursor: 'pointer',
              paddingTop: '8px',
              borderTop: '1px solid rgba(201, 180, 138, 0.15)',
              fontSize: '0.9rem',
              color: 'var(--color-light-2)',
            }}
          >
            <input
              type="checkbox"
              checked={subtitlesEnabled}
              onChange={(e) => setSubtitlesEnabled(e.target.checked)}
              style={{
                width: '18px',
                height: '18px',
                accentColor: 'var(--color-terracota)',
                cursor: 'pointer',
              }}
            />
            <span>Exibir legendas textuais automáticas nas narrações</span>
          </label>
        </section>
      </div>
    </div>
  )
}
