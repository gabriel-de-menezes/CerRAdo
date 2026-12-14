import Page, { PageTitle } from '../components/Page'
import creditsData from '../data/credits.json'
import { SPECIES_TOTAL } from '../lib/species'

const TEAM_MEMBERS = [
  { name: 'Gabriel de Menezes Paulino', role: 'Desenvolvimento' },
  { name: 'Isaac Joaquim Barbosa Andrade', role: 'Desenvolvimento' },
  { name: 'João Victor Rikio Enomoto', role: 'Documentação e acompanhamento do projeto' },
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
          partir dos modelos 3D do próprio projeto, no mesmo estilo. Todas as dez cartas são
          distribuídas sob a licença CC BY-SA 4.0.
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
          A leitura das fichas usa narrações gravadas com voz neural. Se um trecho ainda não tiver
          áudio, ele é lido pela voz do seu navegador. O som ambiente e os efeitos são criados no
          próprio aparelho.
        </p>
      </section>

      <section className="credits-section" aria-labelledby="licenca">
        <h2 id="licenca" className="section-title">
          Licença
        </h2>
        <p>
          O código do CerRAdo é distribuído sob a licença MIT, e as cartas sob a licença CC BY-SA
          4.0. Bibliotecas e materiais de terceiros seguem as próprias licenças, indicadas acima.
        </p>
      </section>
    </Page>
  )
}
