export default function ArToolbar({
  animalName = 'Lobo-guará',
  onBack,
  onToggleSound,
  soundActive = true,
}) {
  return (
    <header
      style={{
        position: 'absolute',
        top: 14,
        left: 14,
        right: 14,
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        backgroundColor: 'rgba(38, 32, 22, 0.92)',
        backdropFilter: 'blur(10px)',
        borderRadius: '24px',
        color: '#FFFFFF',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
        border: '1px solid rgba(217, 163, 43, 0.25)',
        zIndex: 40,
        boxSizing: 'border-box',
      }}
    >
      {/* Botão Voltar `<` */}
      <button
        onClick={onBack}
        aria-label="Voltar ao menu"
        style={{
          background: 'none',
          border: 'none',
          color: '#FFFFFF',
          fontSize: '1.4rem',
          fontWeight: 700,
          cursor: 'pointer',
          padding: '4px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        ❮
      </button>

      {/* Nome do Animal Centralizado em Serifa */}
      <div
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.15rem',
          fontWeight: 700,
          color: 'var(--color-light-2, #F3EBDD)',
          letterSpacing: '0.5px',
        }}
      >
        {animalName}
      </div>

      {/* Ícone de Som / Áudio `🔊` */}
      <button
        onClick={onToggleSound}
        aria-label="Alternar som ambiente ou narração"
        style={{
          background: 'none',
          border: 'none',
          color: soundActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.5)',
          fontSize: '1.25rem',
          cursor: 'pointer',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {soundActive ? '🔊' : '🔇'}
      </button>
    </header>
  )
}
