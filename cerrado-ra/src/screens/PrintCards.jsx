import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { asset } from '../lib/assets'
import { SPECIES } from '../lib/species'

// Folha de impressão: as cinco cartas em tamanho próximo do A6, quatro por
// folha A4. Na impressão, só as cartas aparecem (veja @media print).
export default function PrintCards() {
  return (
    <Page back={{ href: '#/como-usar', label: 'Como usar' }} variant="print">
      <header className="screen-head no-print">
        <PageTitle>Imprimir as cartas</PageTitle>
        <p className="lead">
          As cinco cartas saem em papel A4 comum, quatro por folha, em tamanho próximo do A6.
          Recorte pelas bordas e deixe a carta plana para a câmera.
        </p>
        <div className="actions">
          <button type="button" className="button button--primary" onClick={() => window.print()}>
            <Icon name="print" />
            Imprimir
          </button>
        </div>
      </header>

      <ul className="print-sheet">
        {SPECIES.map((animal) => (
          <li key={animal.id}>
            <img
              src={asset(animal.carta)}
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
