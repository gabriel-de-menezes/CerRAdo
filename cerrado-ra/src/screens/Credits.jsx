import creditsData from '../data/credits.json'

const TEAM_MEMBERS = [
  {
    initials: 'JV',
    name: 'João Victor Rikio Enomoto',
    role: 'Gestão, documentação e interface',
    color: 'var(--color-terracota)',
  },
  {
    initials: 'IA',
    name: 'Isaac Joaquim Barbosa Andrade',
    role: 'Realidade aumentada e integração 3D',
    color: 'var(--color-verde-folha)',
  },
  {
    initials: 'GM',
    name: 'Gabriel de Menezes Paulino',
    role: 'Modelagem 3D, animação e áudio',
    color: 'var(--color-dourado)',
  },
]

const TIMELINE = [
  { date: '15/10', title: 'Pré-produção e proposta', status: 'done' },
  { date: '05/11', title: 'Protótipo (1 animal funcionando)', status: 'current' },
  { date: '26/11', title: 'Versão prévia (funções principais)', status: 'upcoming' },
  { date: '17/12', title: 'Testes, ajustes e entrega final', status: 'upcoming' },
]

export default function Credits({ onBack }) {
  return (
    <div
      style={{
        padding: '24px 20px 40px',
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
            PROJETO APLICADO V · UnDF
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: '1.45rem',
              fontFamily: 'var(--font-heading)',
              color: 'var(--color-light-2)',
            }}
          >
            Equipe & Créditos
          </h1>
        </div>

        <div style={{ width: '42px' }} />
      </header>

      {/* Seção 1: Equipe — Slide 7 */}
      <section style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>SLIDE 7</span>
          <h2
            style={{
              fontSize: '1.15rem',
              fontFamily: 'var(--font-heading)',
              color: 'var(--color-dourado)',
              margin: 0,
            }}
          >
            Quem faz o quê e quando?
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.initials}
              className="card-glass"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px 16px',
                border: '1px solid rgba(201, 180, 138, 0.2)',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: member.color,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                }}
              >
                {member.initials}
              </div>

              <div>
                <h3 style={{ fontSize: '0.98rem', margin: '0 0 2px', color: 'var(--color-light-2)' }}>
                  {member.name}
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--color-areia)', lineHeight: 1.3 }}>
                  {member.role}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: '10px',
            padding: '12px 14px',
            backgroundColor: 'rgba(47, 58, 34, 0.6)',
            borderRadius: '10px',
            fontSize: '0.82rem',
            color: 'var(--color-areia)',
            border: '1px solid rgba(107, 122, 58, 0.3)',
          }}
        >
          🎓 <strong>Orientação:</strong> Profa. Cíntia da Costa Souza · Universidade do Distrito Federal (UnDF) · 2026.2
          <br />
          🔄 <strong>Metodologia:</strong> Scrumban (ciclos curtos, tarefas no Trello e entregas incrementais).
        </div>
      </section>

      {/* Seção 2: Linha do Tempo — Slide 7 */}
      <section style={{ marginBottom: '24px' }}>
        <h2
          style={{
            fontSize: '1.05rem',
            fontFamily: 'var(--font-heading)',
            color: 'var(--color-light-2)',
            margin: '0 0 12px',
          }}
        >
          Cronograma de Entregas
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {TIMELINE.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderRadius: '10px',
                backgroundColor: item.status === 'current' ? 'rgba(217, 163, 43, 0.15)' : 'rgba(42, 36, 24, 0.6)',
                border: item.status === 'current' ? '1px solid var(--color-dourado)' : '1px solid rgba(201, 180, 138, 0.15)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: item.status === 'current' ? 'var(--color-dourado)' : 'var(--color-areia)',
                    fontFamily: 'var(--font-heading)',
                  }}
                >
                  {item.date}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-light-2)' }}>
                  {item.title}
                </span>
              </div>

              {item.status === 'current' && (
                <span
                  className="badge badge-gold"
                  style={{ fontSize: '0.65rem', padding: '2px 6px' }}
                >
                  Estamos aqui
                </span>
              )}
              {item.status === 'done' && (
                <span style={{ color: 'var(--color-verde-folha)', fontSize: '0.85rem' }}>✓</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Seção 3: O que queremos entregar em dezembro — Slide 8 */}
      <section style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <span className="badge badge-terracota" style={{ fontSize: '0.7rem' }}>SLIDE 8</span>
          <h2
            style={{
              fontSize: '1.05rem',
              fontFamily: 'var(--font-heading)',
              color: 'var(--color-dourado)',
              margin: 0,
            }}
          >
            Objetivos de Entrega
          </h2>
        </div>

        <div
          className="card-glass"
          style={{
            padding: '16px',
            border: '1px solid rgba(166, 70, 31, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            fontSize: '0.85rem',
            lineHeight: 1.5,
          }}
        >
          <p style={{ margin: 0 }}>
            📱 <strong>Aplicação WebAR:</strong> aberta por link, direto no navegador do celular.
          </p>
          <p style={{ margin: 0 }}>
            🖨️ <strong>Cinco cartas:</strong> prontas para impressão em papel comum (tamanhos A6 ou A5).
          </p>
          <p style={{ margin: 0 }}>
            🧪 <strong>Validação:</strong> testada em Chrome (Android) e Safari (iOS), com 5 a 10 participantes.
          </p>

          <div
            style={{
              marginTop: '8px',
              paddingTop: '10px',
              borderTop: '1px solid rgba(201, 180, 138, 0.2)',
              textAlign: 'center',
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-heading)',
                fontStyle: 'italic',
                color: 'var(--color-dourado)',
                fontSize: '0.95rem',
                margin: 0,
              }}
            >
              “Conhecer a fauna para preservar o Cerrado.”
            </p>
          </div>
        </div>
      </section>

      {/* Seção 4: Atribuições e Licenças */}
      <section>
        <h2
          style={{
            fontSize: '1.05rem',
            fontFamily: 'var(--font-heading)',
            color: 'var(--color-light-2)',
            margin: '0 0 10px',
          }}
        >
          Atribuições de Mídia (Wikimedia Commons)
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {creditsData.map((item, index) => (
            <div
              key={index}
              style={{
                backgroundColor: 'rgba(42, 36, 24, 0.5)',
                border: '1px solid rgba(201, 180, 138, 0.15)',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.82rem',
              }}
            >
              <div style={{ fontWeight: 600, color: 'var(--color-dourado)', marginBottom: '2px' }}>
                {item.asset}
              </div>
              <div style={{ color: 'var(--color-light-2)' }}>
                Autor: {item.autor} · {item.origem}
              </div>
              <div style={{ color: 'var(--color-areia)', fontSize: '0.75rem', marginTop: '2px' }}>
                Licença: {item.licenca} ·{' '}
                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--color-dourado)', textDecoration: 'underline' }}
                >
                  Link da fonte
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
