import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { cardUrl } from '../lib/resources'
import { SPECIES } from '../lib/species'

// Folha de impressão: as cartas já ilustradas em tamanho próximo do A6, quatro por
// folha A4. Na impressão, só as cartas aparecem (veja @media print).
export default function PrintCards() {
  return (
    <Page back={{ href: '#/como-usar', label: 'Como usar' }} variant="print">
      <header className="screen-head no-print">
        <PageTitle>Imprimir as cartas</PageTitle>
        <p className="lead">
          Imprima em papel A4 comum (cabem quatro cartas por folha), recorte pelas bordas e pronto.
        </p>
        <div className="actions">
          <button type="button" className="button button--primary" onClick={() => window.print()}>
            <Icon name="print" />
            Imprimir
          </button>
        </div>
      </header>

      <ul className="print-sheet">
        {SPECIES.filter(cardUrl).map((animal) => (
          <li key={animal.id}>
            <img
              src={cardUrl(animal)}
              alt={`Carta: ${animal.nomeComum}, ${animal.nomeCientifico}`}
              width="1000"
              height="1400"
              decoding="async"
            />
          </li>
        ))}
      </ul>
    </Page>
  )
}
