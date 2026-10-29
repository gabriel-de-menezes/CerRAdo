export default function Hotspot({ hotspotData, onClose }) {
  if (!hotspotData) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: '22%',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'rgba(42, 36, 24, 0.95)',
        backdropFilter: 'blur(12px)',
        color: 'var(--text-primary)',
        padding: '20px 24px',
        borderRadius: '16px',
        border: '1.5px solid var(--color-dourado)',
        boxShadow: '0 12px 32px rgba(0,0,0,0.6)',
        zIndex: 60,
        maxWidth: '85vw',
        width: '320px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-terracota)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 12px',
          fontSize: '1.1rem',
          boxShadow: '0 0 14px rgba(166, 70, 31, 0.6)',
        }}
      >
        ✦
      </div>

      <h3
        style={{
          margin: '0 0 8px',
          fontSize: '1.2rem',
          fontFamily: 'var(--font-heading)',
          color: 'var(--color-dourado)',
        }}
      >
        {hotspotData.label}
      </h3>

      <p
        style={{
          margin: '0 0 16px',
          fontSize: '0.92rem',
          lineHeight: 1.45,
          color: 'var(--color-light-2)',
        }}
      >
        {hotspotData.info}
      </p>

      <button
        onClick={onClose}
        className="btn btn-primary"
        style={{
          width: '100%',
          padding: '10px 18px',
          borderRadius: '10px',
          fontSize: '0.9rem',
          fontWeight: 700,
        }}
      >
        Entendido
      </button>
    </div>
  )
}
