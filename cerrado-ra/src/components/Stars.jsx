import Icon from './Icon'

// Estrelas de um desafio (0 a 3). O texto acessível diz quantas foram ganhas.
export default function Stars({ count, size = 20, className }) {
  return (
    <span className={className ? `stars ${className}` : 'stars'}>
      {[1, 2, 3].map((value) => (
        <Icon key={value} name="star" size={size} className={value <= count ? 'is-on' : ''} />
      ))}
      <span className="visually-hidden">
        {count === 1 ? '1 estrela de 3' : `${count} estrelas de 3`}
      </span>
    </span>
  )
}
