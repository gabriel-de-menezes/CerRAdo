export default function Menu({ onNavigate }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: '100vh',
        padding: '36px 20px 24px',
        boxSizing: 'border-box',
        backgroundColor: 'var(--color-dark-1)',
        backgroundImage: 'radial-gradient(circle at 50% 15%, #383020 0%, var(--color-dark-1) 70%)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Cabeçalho do App / Logo */}
      <div style={{ textAlign: 'center', maxWidth: '380px', width: '100%' }}>
        <span
          style={{
            fontSize: '0.72rem',
            letterSpacing: '2.5px',
            textTransform: 'uppercase',
            color: 'var(--color-areia)',
            fontWeight: 600,
            display: 'block',
            marginBottom: '6px',
          }}
        >
          GUIA DE CAMPO INTERATIVO
        </span>

        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '2.8rem',
            margin: '0 0 6px',
            letterSpacing: '1px',
            color: 'var(--color-light-2)',
          }}
        >
          Cer<span style={{ color: 'var(--color-dourado)' }}>RA</span>do
        </h1>

        <p
          style={{
            margin: '0 auto',
            color: 'var(--color-areia)',
            fontSize: '0.95rem',
            lineHeight: 1.4,
            maxWidth: '300px',
          }}
        >
          Explore, aprenda e colecione a fauna do Cerrado em Realidade Aumentada
        </p>

        <div
          style={{
            width: '48px',
            height: '2px',
            backgroundColor: 'var(--color-dourado)',
            margin: '16px auto 0',
            opacity: 0.7,
          }}
        />
      </div>

      {/* Grid de Navegação Principal */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          width: '100%',
          maxWidth: '360px',
          margin: '28px 0',
        }}
      >
        {/* Card Destaque: Modo Cartas (AR) */}
        <button
          onClick={() => onNavigate('ar')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderRadius: '16px',
            backgroundColor: 'var(--action-primary)',
            color: 'var(--color-light-1)',
            boxShadow: '0 8px 20px rgba(166, 70, 31, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ fontSize: '1.8rem' }}>📷</span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 700, fontSize: '1.05rem', fontFamily: 'var(--font-heading)' }}>
                  Modo Cartas (AR)
                </span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    backgroundColor: 'var(--color-dourado)',
                    color: 'var(--color-dark-1)',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                  }}
                >
                  Principal
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '0.8rem', opacity: 0.9, fontWeight: 400 }}>
                Aponte a câmera para as ilustrações
              </p>
            </div>
          </div>
          <span style={{ fontSize: '1.2rem', opacity: 0.8 }}>→</span>
        </button>

        {/* Card: Álbum de Espécies */}
        <button
          onClick={() => onNavigate('album')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderRadius: '14px',
            backgroundColor: 'var(--surface-card)',
            backdropFilter: 'blur(8px)',
            color: 'var(--color-light-2)',
            border: '1px solid rgba(107, 122, 58, 0.4)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.6rem' }}>📖</span>
            <div>
              <span style={{ fontWeight: 600, fontSize: '0.98rem' }}>
                Álbum de Espécies
              </span>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--color-areia)', fontWeight: 400 }}>
                Carimbos e catálogo da fauna salva
              </p>
            </div>
          </div>
          <span style={{ fontSize: '1.1rem', color: 'var(--color-areia)' }}>→</span>
        </button>

        {/* Card: Modo Galeria 3D */}
        <button
          onClick={() => onNavigate('gallery')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderRadius: '14px',
            backgroundColor: 'var(--surface-card)',
            backdropFilter: 'blur(8px)',
            color: 'var(--color-light-2)',
            border: '1px solid rgba(201, 180, 138, 0.25)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.6rem' }}>🦁</span>
            <div>
              <span style={{ fontWeight: 600, fontSize: '0.98rem' }}>
                Modo Galeria 3D
              </span>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--color-areia)', fontWeight: 400 }}>
                Visualizador 3D direto na tela sem cartas
              </p>
            </div>
          </div>
          <span style={{ fontSize: '1.1rem', color: 'var(--color-areia)' }}>→</span>
        </button>

        {/* Card: Quiz do Cerrado */}
        <button
          onClick={() => onNavigate('quiz')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderRadius: '14px',
            backgroundColor: 'var(--surface-card)',
            backdropFilter: 'blur(8px)',
            color: 'var(--color-light-2)',
            border: '1px solid rgba(217, 163, 43, 0.35)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.6rem' }}>❓</span>
            <div>
              <span style={{ fontWeight: 600, fontSize: '0.98rem' }}>
                Quiz do Cerrado
              </span>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--color-areia)', fontWeight: 400 }}>
                5 perguntas e desafio de conservação
              </p>
            </div>
          </div>
          <span style={{ fontSize: '1.1rem', color: 'var(--color-areia)' }}>→</span>
        </button>

        {/* Linha utilitária: Configurações & Créditos */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
          <button
            onClick={() => onNavigate('settings')}
            className="btn btn-ghost"
            style={{
              flex: 1,
              padding: '10px',
              fontSize: '0.85rem',
              borderRadius: '12px',
              border: '1px solid rgba(201, 180, 138, 0.25)',
              color: 'var(--color-areia)',
            }}
          >
            ⚙️ Ajustes
          </button>
          <button
            onClick={() => onNavigate('credits')}
            className="btn btn-ghost"
            style={{
              flex: 1,
              padding: '10px',
              fontSize: '0.85rem',
              borderRadius: '12px',
              border: '1px solid rgba(201, 180, 138, 0.25)',
              color: 'var(--color-areia)',
            }}
          >
            📜 Equipe & Créditos
          </button>
        </div>
      </div>

      {/* Rodapé institucional */}
      <footer
        style={{
          fontSize: '0.75rem',
          color: 'var(--color-areia)',
          opacity: 0.8,
          textAlign: 'center',
        }}
      >
        UnDF · Projeto Aplicado V · 2026.2
      </footer>
    </div>
  )
}
