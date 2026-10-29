import animalsData from '../data/animals.json'

const ANIMAL_ICONS = {
  'lobo-guara': '🐺',
  'tamandua-bandeira': '🐜',
  'seriema': '🪶',
  'onca-pintada': '🐆',
  'sucuri': '🐍',
}

export default function Album({ onBack, isUnlocked }) {
  const totalAnimals = animalsData.length
  const unlockedCount = animalsData.filter((a) => isUnlocked(a.id)).length
  const progressPercent = Math.round((unlockedCount / totalAnimals) * 100)

  return (
    <div
      style={{
        padding: '24px 20px',
        minHeight: '100vh',
        backgroundColor: 'var(--color-dark-1)',
        backgroundImage: 'radial-gradient(circle at 50% 10%, #362e1e 0%, var(--color-dark-1) 80%)',
        color: 'var(--text-primary)',
        boxSizing: 'border-box',
      }}
    >
      {/* Barra Superior */}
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
            COLEÇÃO DA FAUNA
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: '1.5rem',
              fontFamily: 'var(--font-heading)',
              color: 'var(--color-light-2)',
            }}
          >
            Álbum de Espécies
          </h1>
        </div>

        <div style={{ width: '42px' }} />
      </header>

      {/* Cartão de Progresso / Slide 5 */}
      <div
        className="card-glass"
        style={{
          marginBottom: '24px',
          padding: '16px 20px',
          border: '1px solid rgba(217, 163, 43, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-areia)', fontWeight: 600 }}>
            Progresso da Expedição
          </span>
          <span
            className="badge badge-gold"
            style={{ fontSize: '0.78rem', fontWeight: 700 }}
          >
            {unlockedCount} de {totalAnimals} carimbos
          </span>
        </div>

        {/* Barra de Progresso temática */}
        <div
          style={{
            width: '100%',
            height: '8px',
            backgroundColor: 'rgba(42, 36, 24, 0.8)',
            borderRadius: '4px',
            overflow: 'hidden',
            border: '1px solid rgba(201, 180, 138, 0.2)',
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: '100%',
              backgroundColor: 'var(--color-dourado)',
              backgroundImage: 'linear-gradient(90deg, var(--color-terracota), var(--color-dourado))',
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-areia)', opacity: 0.9 }}>
          💡 <em>Aponte para a carta impressa no Modo Cartas para desbloquear o carimbo permanente.</em>
        </p>
      </div>

      {/* Grid de Animais em formato de Carimbos */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: '16px',
        }}
      >
        {animalsData.map((animal) => {
          const unlocked = isUnlocked(animal.id)
          const icon = ANIMAL_ICONS[animal.id] || '🐾'

          return (
            <div
              key={animal.id}
              style={{
                backgroundColor: unlocked ? 'var(--surface-card)' : 'rgba(42, 36, 24, 0.5)',
                backdropFilter: 'blur(6px)',
                borderRadius: '16px',
                padding: '18px 14px',
                textAlign: 'center',
                border: unlocked
                  ? '1.5px solid var(--color-verde-folha)'
                  : '1.5px dashed rgba(201, 180, 138, 0.3)',
                boxShadow: unlocked
                  ? '0 6px 16px rgba(0,0,0,0.3)'
                  : 'none',
                position: 'relative',
                transition: 'transform 0.2s ease',
              }}
            >
              {unlocked && (
                <div
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    backgroundColor: 'var(--color-verde-folha)',
                    color: 'var(--color-light-1)',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  ✓ Visto
                </div>
              )}

              <div
                style={{
                  fontSize: '3rem',
                  marginBottom: '10px',
                  filter: unlocked ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))' : 'grayscale(100%) opacity(35%)',
                }}
              >
                {unlocked ? icon : '❓'}
              </div>

              <h3
                style={{
                  fontSize: '1.05rem',
                  margin: '4px 0 2px',
                  fontFamily: 'var(--font-heading)',
                  color: unlocked ? 'var(--color-light-2)' : 'var(--color-areia)',
                }}
              >
                {unlocked ? animal.nomeComum : 'Desconhecido'}
              </h3>

              <p
                style={{
                  fontSize: '0.75rem',
                  fontStyle: 'italic',
                  color: 'var(--color-areia)',
                  margin: '0 0 10px',
                  opacity: unlocked ? 0.9 : 0.4,
                }}
              >
                {unlocked ? animal.nomeCientifico : 'Bioma Cerrado'}
              </p>

              <span
                style={{
                  fontSize: '0.72rem',
                  display: 'inline-block',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontWeight: 600,
                  backgroundColor: unlocked
                    ? 'rgba(107, 122, 58, 0.25)'
                    : 'rgba(201, 180, 138, 0.1)',
                  color: unlocked
                    ? 'var(--color-light-2)'
                    : 'var(--color-areia)',
                }}
              >
                {unlocked ? '🐾 No Catálogo' : 'Aponte a câmera'}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
