import { cardUrl } from '../lib/resources'

// Prancha com o recorte da ilustração low poly da carta: mostra só a cena,
// sem a moldura e o título impressos. Todas as cartas usam o mesmo gabarito.
// shape: tall (recorte inteiro) | wide (faixa central, para composições largas).
// Espécie sem carta ainda: prancha vazia com o nome, no mesmo tamanho.
export default function Plate({
  animal,
  caption,
  className,
  shape = 'tall',
  loading = 'lazy',
  decorative = false,
}) {
  const src = cardUrl(animal)
  const classes = ['plate', `plate--${shape}`, !src && 'plate--pending', className]
    .filter(Boolean)
    .join(' ')
  return (
    <figure className={classes}>
      <div className="plate__crop">
        {src ? (
          <img
            src={src}
            alt={decorative ? '' : `Ilustração low poly: ${animal.nomeComum.toLowerCase()} no Cerrado`}
            width="1000"
            height="1400"
            loading={loading}
            decoding="async"
          />
        ) : (
          <span className="plate__pending" aria-hidden={decorative || undefined}>
            <span className="plate__pending-name">{animal.nomeComum}</span>
            <span className="plate__pending-note">Ilustração em preparação</span>
          </span>
        )}
      </div>
      {caption && <figcaption className="plate__caption">{caption}</figcaption>}
    </figure>
  )
}
