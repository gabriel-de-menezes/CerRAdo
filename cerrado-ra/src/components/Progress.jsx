// Progresso real do álbum: uma marca por espécie registrada.
export default function Progress({ count, total, className }) {
  return (
    <div className={className ? `progress ${className}` : 'progress'}>
      <p className="progress__label">
        {count === 0
          ? `Seu álbum: nenhum dos ${total} animais registrado ainda.`
          : `Seu álbum: ${count} de ${total} animais registrados.`}
      </p>
      <span className="progress__marks" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span key={index} className={index < count ? 'is-filled' : undefined} />
        ))}
      </span>
    </div>
  )
}
