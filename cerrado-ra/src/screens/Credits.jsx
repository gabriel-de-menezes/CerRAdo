import Page, { PageTitle } from '../components/Page'
import creditsData from '../data/credits.json'
import { SPECIES_TOTAL } from '../lib/species'
import TeamMember from '../components/TeamMember'

// Avatares 3D da equipe, vindos do jogo UnDFight (convertidos de FBX para GLB).
const TEAM_MEMBERS = [
  {
    name: 'João Victor Rikio Enomoto',
    role: 'Gestão, documentação e interface',
    model: 'models/equipe/enomoto.glb',
  },
  {
    name: 'Isaac Joaquim Barbosa Andrade',
    role: 'Modelagem 3D e desenvolvimento',
    model: 'models/equipe/isaac.glb',
  },
  {
    name: 'Gabriel de Menezes Paulino',
    role: 'Modelagem 3D e desenvolvimento',
    model: 'models/equipe/gabriel.glb',
  },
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
        <ul className="team-grid">
          {TEAM_MEMBERS.map((member) => (
            <TeamMember key={member.name} {...member} />
          ))}
        </ul>
        <p className="team-grid__note">
          Avatares 3D da equipe criados para o jogo UnDFight. Arraste para girar.
        </p>
        <dl className="definition-list">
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
          Aproximar estudantes de {SPECIES_TOTAL} animais do Cerrado com cartas, modelos 3D e conteúdo
          educativo acessível direto no navegador.
        </p>
      </section>

      <section className="credits-section" aria-labelledby="atribuicoes">
        <h2 id="atribuicoes" className="section-title">
          Atribuições de mídia e software
        </h2>
        <p>
          As ilustrações das cartas 01 a 05 foram adaptadas em estilo low poly a partir das fotos
          abaixo, seguindo as licenças originais. As cartas 06 a 10 foram feitas pela equipe a
          partir dos modelos 3D do próprio projeto, no mesmo estilo.
        </p>
        <ul className="attribution-list">
          {creditsData.map((item) => (
            <li key={item.asset}>
              <p className="attribution-list__asset">{item.asset}</p>
              <p>
                {item.autor}, {item.origem}.{item.licenca && ` Licença ${item.licenca}.`}{' '}
                {item.link && (
                  <a href={item.link} target="_blank" rel="noreferrer">
                    Ver fonte
                    <span className="visually-hidden"> de {item.asset} (abre em nova aba)</span>
                  </a>
                )}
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
          A leitura das fichas usa a voz do seu navegador. O som ambiente e os efeitos são criados
          no próprio aparelho.
        </p>
      </section>
    </Page>
  )
}
