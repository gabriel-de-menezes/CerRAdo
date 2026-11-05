import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import Progress from '../components/Progress'
import { asset } from '../lib/assets'
import { cardFileName, SPECIES, SPECIES_TOTAL, speciesHref, speciesNumber } from '../lib/species'

export default function Album({ isUnlocked, missingId }) {
  const count = SPECIES.filter((animal) => isUnlocked(animal.id)).length

  return (
    <Page variant="wide">
      <header className="screen-head">
        <PageTitle>Álbum de campo</PageTitle>
        <p className="lead">
          Os cinco animais do guia. Um animal entra no álbum quando você o vê em 3D, quando a
          câmera reconhece a carta dele ou quando você registra depois de ler a ficha.
        </p>
        <Progress count={count} total={SPECIES_TOTAL} />
      </header>

      {missingId && (
        <p className="notice" role="status">
          Não encontramos o animal “{missingId}”. Escolha um dos cinco abaixo.
        </p>
      )}

      <ol className="specimens">
        {SPECIES.map((animal) => {
          const found = isUnlocked(animal.id)
          return (
            <li key={animal.id} className={found ? 'specimen is-found' : 'specimen'}>
              <a
                className="specimen__figure"
                href={speciesHref('ficha', animal.id)}
                tabIndex={-1}
                aria-hidden="true"
              >
                <Plate animal={animal} decorative />
              </a>
              <div className="specimen__body">
                <p className="specimen__number">{speciesNumber(animal)}</p>
                <h2 className="specimen__name">
                  <a href={speciesHref('ficha', animal.id)}>{animal.nomeComum}</a>
                </h2>
                <p className="specimen__latin">
                  <i>{animal.nomeCientifico}</i>
                </p>
                <p className="specimen__state">
                  {found ? (
                    <>
                      <Icon name="check" size={18} />
                      Encontrado
                    </>
                  ) : (
                    'Ainda não encontrado'
                  )}
                </p>
                <ul className="specimen__links" aria-label={`Opções para ${animal.nomeComum}`}>
                  <li>
                    <a href={speciesHref('explorar', animal.id)}>Ver em 3D</a>
                  </li>
                  <li>
                    <a href={speciesHref('ficha', animal.id)}>Ficha</a>
                  </li>
                  <li>
                    <a href={asset(animal.carta)} download={cardFileName(animal)}>
                      Carta
                      <span className="visually-hidden"> (baixar imagem PNG)</span>
                    </a>
                  </li>
                </ul>
              </div>
            </li>
          )
        })}
      </ol>
    </Page>
  )
}
