import { asset } from '../lib/assets'

// Prancha com o recorte da ilustração low poly da carta: mostra só a cena,
// sem a moldura e o título impressos. Todas as cartas usam o mesmo gabarito.
// shape: tall (recorte inteiro) | wide (faixa central, para composições largas).
export default function Plate({
  animal,
  caption,
  className,
  shape = 'tall',
  loading = 'lazy',
  decorative = false,
}) {
  const classes = ['plate', `plate--${shape}`, className].filter(Boolean).join(' ')
  return (
    <figure className={classes}>
      <div className="plate__crop">
        <img
          src={asset(animal.carta)}
          alt={decorative ? '' : `Ilustração low poly: ${animal.nomeComum.toLowerCase()} no Cerrado`}
          width="1000"
          height="1400"
          loading={loading}
          decoding="async"
        />
      </div>
      {caption && <figcaption className="plate__caption">{caption}</figcaption>}
    </figure>
  )
}
