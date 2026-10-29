import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'
import { useSpeech } from '../hooks/useSpeech'

export default function Learn({ animal }) {
  const speech = useSpeech()
  const speaking = speech.status === 'speaking'

  const narration = [
    animal.nomeComum + '.',
    animal.resumo,
    ...animal.ficha.map((section) => `${section.titulo}. ${section.texto}`),
  ].join(' ')

  return (
    <Page back={{ href: '#/', label: 'Início' }} variant="reading">
      <article className="learn">
        <header className="learn__head">
          <PageTitle>Ficha do {animal.nomeComum.toLowerCase()}</PageTitle>
          <p className="sci-name">{animal.nomeCientifico}</p>
          <p className="lead">{animal.resumo}</p>

          {speech.supported && (
            <div className="speech">
              <button
                type="button"
                className="button button--quiet"
                onClick={() => (speaking ? speech.stop() : speech.speak(narration))}
                aria-pressed={speaking}
              >
                <Icon name={speaking ? 'stop' : 'speaker'} />
                {speaking ? 'Parar leitura' : 'Ouvir a ficha'}
              </button>
              <p className="speech__note" role="status">
                {speaking && 'Lendo com a voz do seu navegador.'}
                {speech.status === 'error' && 'O navegador não conseguiu ler o texto em voz alta.'}
                {speech.status === 'idle' && 'Leitura com a voz sintetizada do seu navegador.'}
              </p>
            </div>
          )}
        </header>

        <aside className="learn__aside">
          <Plate loading="lazy" />
          <dl className="definition-list definition-list--compact">
            <div>
              <dt>Conservação</dt>
              <dd>{animal.statusConservacao}</dd>
            </div>
            <div>
              <dt>Alimentação</dt>
              <dd>{animal.dieta}</dd>
            </div>
            <div>
              <dt>Onde vive</dt>
              <dd>{animal.habitat}</dd>
            </div>
          </dl>
          <p className="source-note">Fontes: {animal.fonteRevisao}.</p>
        </aside>

        <div className="learn__body">
          {animal.ficha.map((section) => (
            <section key={section.titulo} className="learn__section">
              <h2 className="section-title">{section.titulo}</h2>
              <p>{section.texto}</p>
            </section>
          ))}
        </div>

        <footer className="next-step">
          <h2 className="section-title">Teste o que aprendeu</h2>
          <p>Três perguntas sobre o que está nesta ficha.</p>
          <div className="actions">
            <a className="button button--primary" href="#/quiz">
              Responder 3 perguntas
            </a>
            <a className="button button--secondary" href="#/explorar">
              <Icon name="cube" />
              Explorar em 3D
            </a>
          </div>
        </footer>
      </article>
    </Page>
  )
}
