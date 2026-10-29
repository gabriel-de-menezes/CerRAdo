import { asset } from '../lib/assets'

// Prancha com o recorte da ilustração da carta do lobo-guará: mostra só a
// cena low poly, sem a moldura e o título impressos na carta.
export default function Plate({ caption, className, loading = 'eager' }) {
  return (
    <figure className={className ? `plate ${className}` : 'plate'}>
      <div className="plate__crop">
        <img
          src={asset('cards/card-lobo-guara.png')}
          alt="Ilustração low poly de um lobo-guará caminhando no campo"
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
