import Page, { PageTitle } from '../components/Page'
import { AR_TARGET_IN_BUILD } from '../lib/arTarget'
import { storageIsPersistent } from '../lib/storage'

export default function Help() {
  return (
    <Page back={{ href: '#/', label: 'Início' }} variant="reading">
      <header className="screen-head">
        <PageTitle>Como usar</PageTitle>
        <p className="lead">
          Uma visita ao CerRAdo leva de cinco a dez minutos. Não precisa de cadastro nem de
          instalar nada.
        </p>
      </header>

      <ol className="steps">
        <li>
          <h2 className="section-title">Explore o lobo-guará em 3D</h2>
          <p>
            Arraste para girar o modelo. Para aproximar ou afastar, use dois dedos na tela ou a roda
            do mouse. Os botões abaixo do modelo fazem o mesmo, e Restaurar vista volta ao
            enquadramento inicial.
          </p>
          <p>
            No teclado, selecione o modelo e use as setas para girar, as teclas + e − para
            aproximar e 0 para restaurar a vista.
          </p>
        </li>
        <li>
          <h2 className="section-title">Leia a ficha e responda às perguntas</h2>
          <p>
            A ficha resume o corpo, a alimentação, o modo de vida e as ameaças ao lobo-guará. As três
            perguntas usam só o que está nela.
          </p>
        </li>
        <li>
          <h2 className="section-title">Confira o álbum de campo</h2>
          <p>O lobo-guará entra no álbum assim que o modelo 3D termina de carregar.</p>
        </li>
      </ol>

      <section className="help-section" aria-labelledby="ajuda-camera">
        <h2 id="ajuda-camera" className="section-title">
          Câmera e carta
        </h2>
        <p>
          O modo câmera mostra o modelo sobre a carta impressa do lobo-guará.{' '}
          {AR_TARGET_IN_BUILD
            ? 'A câmera só é ligada quando você toca em Abrir câmera.'
            : 'Nesta versão, o reconhecimento da carta ainda não está disponível, então a câmera não é usada.'}
        </p>
      </section>

      <section className="help-section" aria-labelledby="ajuda-dados">
        <h2 id="ajuda-dados" className="section-title">
          Seus dados
        </h2>
        <p>
          O CerRAdo não pede cadastro e não envia dados. O álbum e as preferências ficam guardados
          apenas neste navegador.
        </p>
        {!storageIsPersistent && (
          <p className="notice">
            Este navegador bloqueou o armazenamento local. O progresso vale só até você fechar a
            página.
          </p>
        )}
      </section>
    </Page>
  )
}
