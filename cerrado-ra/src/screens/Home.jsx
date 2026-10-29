import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import Plate from '../components/Plate'

export default function Home({ animal, discovered }) {
  return (
    <Page variant="home">
      <section className="home">
        <div className="home__intro">
          <PageTitle className="display">{animal.nomeComum}</PageTitle>
          <p className="sci-name">{animal.nomeCientifico}</p>
          <p className="lead">
            Conheça de perto o maior canídeo da América do Sul. Gire o modelo 3D, observe as
            pernas longas e as orelhas grandes e registre o lobo no seu álbum de campo.
          </p>
          <div className="actions">
            <a className="button button--primary" href="#/explorar">
              <Icon name="cube" />
              Explorar em 3D
            </a>
            <a className="button button--secondary" href="#/camera">
              <Icon name="camera" />
              Ver com a câmera
            </a>
          </div>
        </div>

        <Plate
          className="home__plate"
          caption={
            <>
              <span className="plate__caption-name">Lobo-guará no campo</span>
              Ilustração low poly da carta CerRAdo. Espécie vulnerável segundo o ICMBio.
            </>
          }
        />
      </section>

      <nav className="home-nav" aria-label="Mais do guia">
        <a className="home-nav__link" href="#/ficha">
          <Icon name="book" />
          <span>
            Ficha e perguntas
            <small>Leia sobre o lobo-guará e teste o que aprendeu</small>
          </span>
        </a>
        <a className="home-nav__link" href="#/album">
          <Icon name="album" />
          <span>
            Álbum de campo
            <small>{discovered ? 'Lobo-guará registrado' : 'Nenhuma espécie registrada ainda'}</small>
          </span>
        </a>
        <a className="home-nav__link" href="#/como-usar">
          <Icon name="help" />
          <span>Como usar</span>
        </a>
        <a className="home-nav__link" href="#/preferencias">
          <Icon name="sliders" />
          <span>Preferências</span>
        </a>
        <a className="home-nav__link" href="#/creditos">
          <Icon name="info" />
          <span>Créditos</span>
        </a>
      </nav>
    </Page>
  )
}
