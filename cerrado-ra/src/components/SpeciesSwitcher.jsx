import { SPECIES, speciesHref } from '../lib/species'
import Plate from './Plate'

// Troca rápida de espécie na mesma tela (explorar ou ficha).
export default function SpeciesSwitcher({ route, currentId, isUnlocked }) {
  return (
    <nav className="switcher" aria-label="Trocar de animal">
      <ul className="switcher__list">
        {SPECIES.map((animal) => {
          const current = animal.id === currentId
          return (
            <li key={animal.id}>
              <a
                className="switcher__link"
                href={speciesHref(route, animal.id)}
                aria-current={current ? 'page' : undefined}
              >
                <Plate animal={animal} decorative className="switcher__plate" />
                <span className="switcher__name">
                  {animal.nomeComum}
                  {isUnlocked(animal.id) && <span className="visually-hidden"> (figurinha no álbum)</span>}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
