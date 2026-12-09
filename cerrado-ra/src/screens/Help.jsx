import Guide from '../components/Guide'
import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { PASS_SCORE, QUIZ_LENGTH } from '../hooks/useProgress'
import { cardUrl } from '../lib/resources'
import { storageIsPersistent } from '../lib/storage'
import { cardFileName, SPECIES } from '../lib/species'
import { replayTutorial } from '../lib/tutorial'

export default function Help({ preferences }) {
  return (
    <Page variant="reading">
      <header className="screen-head">
        <PageTitle>Como usar</PageTitle>
        <p className="lead">
          Siga a trilha do safari ou comece por onde quiser. E não precisa instalar nada.
        </p>
      </header>

      <Guide
        pose="wave"
        say="Quer que eu explique tudo de novo? É rapidinho!"
        preferences={preferences}
        className="help-guide"
        actions={
          <button type="button" className="button button--secondary" onClick={replayTutorial}>
            Rever o tutorial
          </button>
        }
      >
        <p>Quer que eu explique tudo de novo? É rapidinho!</p>
      </Guide>

      <ol className="steps">
        <li>
          <h2 className="section-title">Veja os animais em 3D</h2>
          <p>
            Escolha um bicho no álbum e abra em 3D. Arraste para girar e use dois dedos (ou a
            rodinha do mouse) para chegar perto.
          </p>
          <p>No teclado: as setas giram, + e − aproximam e 0 centraliza.</p>
          <a className="text-button" href="#/album">
            Abrir o álbum
            <Icon name="arrow" size={20} />
          </a>
        </li>
        <li>
          <h2 className="section-title">Aponte a câmera para uma carta</h2>
          <p>
            Deixe a carta retinha num lugar bem claro e aponte o celular. A câmera descobre sozinha
            qual é o animal.
          </p>
          <a className="text-button" href="#/camera">
            Abrir a câmera
            <Icon name="arrow" size={20} />
          </a>
        </li>
        <li>
          <h2 className="section-title">Leia a ficha e encare o desafio</h2>
          <p>
            Cada animal tem {QUIZ_LENGTH} perguntas. Acertando {PASS_SCORE}, a figurinha vai para o seu álbum. Errou?
            Dá para tentar de novo quantas vezes quiser.
          </p>
          <a className="text-button" href="#/quiz">
            Ver os desafios
            <Icon name="arrow" size={20} />
          </a>
        </li>
      </ol>

      <section className="help-section" aria-labelledby="ajuda-cartas">
        <h2 id="ajuda-cartas" className="section-title">
          As cartas
        </h2>
        <p>Baixe uma por uma ou imprima todas de uma vez, em papel comum.</p>
        <ul className="download-list">
          {SPECIES.filter(cardUrl).map((animal) => (
            <li key={animal.id}>
              <a href={cardUrl(animal)} download={cardFileName(animal)}>
                <Icon name="download" size={20} />
                {animal.nomeComum}
                <span className="visually-hidden"> (carta em PNG)</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="actions">
          <a className="button button--secondary" href="#/imprimir">
            <Icon name="print" />
            Imprimir as cartas
          </a>
        </div>
      </section>

      <section className="help-section" aria-labelledby="ajuda-camera">
        <h2 id="ajuda-camera" className="section-title">
          Câmera e privacidade
        </h2>
        <p>
          A câmera só liga quando você pede e desliga quando você sai. Tudo acontece no seu
          celular: nenhuma imagem é enviada, e as fotos só são salvas se você quiser.
        </p>
      </section>

      <section className="help-section" aria-labelledby="ajuda-dados">
        <h2 id="ajuda-dados" className="section-title">
          Seus dados
        </h2>
        <p>
          Sem cadastro e sem envio de dados. Seu álbum e suas preferências ficam guardados só
          neste navegador.
        </p>
        {!storageIsPersistent && (
          <p className="notice">
            Este navegador não deixa guardar o progresso: ele some quando você fechar a página.
          </p>
        )}
      </section>
    </Page>
  )
}
