import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { asset } from '../lib/assets'

export default function Album({ animals, isUnlocked }) {
  const count = animals.filter((animal) => isUnlocked(animal.id)).length
  const total = animals.length

  return (
    <Page back={{ href: '#/', label: 'Início' }} variant="default">
      <header className="screen-head">
        <PageTitle>Álbum de campo</PageTitle>
        <p className="lead">
          Uma espécie entra no álbum quando o modelo 3D dela termina de carregar. Nesta versão, o
          guia traz uma espécie: o lobo-guará.
        </p>
        <p className="album__count">
          {count} de {total} {total === 1 ? 'espécie registrada' : 'espécies registradas'}
        </p>
      </header>

      <ul className="album">
        {animals.map((animal) =>
          isUnlocked(animal.id) ? (
            <li key={animal.id} className="specimen">
              <img
                className="card-image"
                src={asset(animal.carta)}
                alt={`Carta do ${animal.nomeComum}`}
                width="1000"
                height="1400"
                loading="lazy"
                decoding="async"
              />
              <div className="specimen__body">
                <h2 className="specimen__name">{animal.nomeComum}</h2>
                <p className="sci-name">{animal.nomeCientifico}</p>
                <p className="specimen__state">
                  <Icon name="check" size={20} />
                  Registrado no seu álbum
                </p>
                <dl className="definition-list definition-list--compact">
                  <div>
                    <dt>Conservação</dt>
                    <dd>{animal.statusConservacao}</dd>
                  </div>
                  <div>
                    <dt>Onde vive</dt>
                    <dd>{animal.habitat}</dd>
                  </div>
                </dl>
                <div className="actions">
                  <a className="button button--secondary" href="#/explorar">
                    <Icon name="cube" />
                    Explorar de novo
                  </a>
                  <a className="button button--quiet" href="#/ficha">
                    Ler a ficha
                  </a>
                </div>
              </div>
            </li>
          ) : (
            <li key={animal.id} className="specimen specimen--empty">
              <div className="specimen__slot" aria-hidden="true">
                <Icon name="card" size={40} />
              </div>
              <div className="specimen__body">
                <h2 className="specimen__name">{animal.nomeComum}</h2>
                <p className="specimen__state">Ainda não registrado.</p>
                <p>Abra o modelo 3D do lobo-guará para colocá-lo no álbum.</p>
                <div className="actions">
                  <a className="button button--primary" href="#/explorar">
                    <Icon name="cube" />
                    Explorar em 3D
                  </a>
                </div>
              </div>
            </li>
          )
        )}
      </ul>
    </Page>
  )
}
