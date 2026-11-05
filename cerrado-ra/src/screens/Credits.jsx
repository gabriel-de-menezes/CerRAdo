import Page, { PageTitle } from '../components/Page'
import creditsData from '../data/credits.json'
import { soundUrl } from '../lib/resources'
import { SPECIES } from '../lib/species'

const HAS_ANIMAL_SOUNDS = SPECIES.some((animal) => soundUrl(animal))

const TEAM_MEMBERS = [
  { name: 'João Victor Rikio Enomoto', role: 'Gestão, documentação e interface' },
  { name: 'Isaac Joaquim Barbosa Andrade', role: 'Realidade aumentada e integração 3D' },
  { name: 'Gabriel de Menezes Paulino', role: 'Modelagem 3D, animação e áudio' },
]

export default function Credits() {
  return (
    <Page variant="reading">
      <header className="screen-head">
        <PageTitle>Equipe e créditos</PageTitle>
        <p className="lead">
          CerRAdo é o Projeto Aplicado V da Universidade do Distrito Federal (UnDF), 2026.2.
        </p>
        <p className="motto">“Conhecer a fauna para preservar o Cerrado.”</p>
      </header>

      <section className="credits-section" aria-labelledby="equipe">
        <h2 id="equipe" className="section-title">
          Equipe
        </h2>
        <dl className="definition-list">
          {TEAM_MEMBERS.map((member) => (
            <div key={member.name}>
              <dt>{member.name}</dt>
              <dd>{member.role}</dd>
            </div>
          ))}
          <div>
            <dt>Orientação</dt>
            <dd>Profa. Cíntia da Costa Souza, Universidade do Distrito Federal (UnDF)</dd>
          </div>
          <div>
            <dt>Metodologia</dt>
            <dd>Scrumban: ciclos curtos, tarefas no Trello e entregas incrementais.</dd>
          </div>
        </dl>
      </section>

      <section className="credits-section" aria-labelledby="proposito">
        <h2 id="proposito" className="section-title">
          Propósito
        </h2>
        <p>
          Aproximar estudantes de cinco animais do Cerrado (lobo-guará, tamanduá-bandeira,
          seriema, onça-pintada e sucuri) com cartas, modelos 3D e conteúdo educativo acessível
          direto no navegador.
        </p>
      </section>

      <section className="credits-section" aria-labelledby="atribuicoes">
        <h2 id="atribuicoes" className="section-title">
          Atribuições de mídia e software
        </h2>
        <p>
          As ilustrações das cartas foram adaptadas em estilo low poly a partir das fotos abaixo,
          seguindo as licenças originais.
        </p>
        <ul className="attribution-list">
          {creditsData.map((item) => (
            <li key={item.asset}>
              <p className="attribution-list__asset">{item.asset}</p>
              <p>
                {item.autor}, {item.origem}. Licença {item.licenca}.{' '}
                <a href={item.link} target="_blank" rel="noreferrer">
                  Ver fonte
                  <span className="visually-hidden"> de {item.asset} (abre em nova aba)</span>
                </a>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="credits-section" aria-labelledby="sons">
        <h2 id="sons" className="section-title">
          Voz e sons
        </h2>
        <p>
          A leitura das fichas usa a voz sintetizada do seu navegador. O som ambiente e os efeitos
          do quiz e do álbum são gerados no próprio aparelho; não são gravações.
          {!HAS_ANIMAL_SOUNDS && ' Sons reais dos animais ainda não foram incluídos.'}
        </p>
      </section>
    </Page>
  )
}
