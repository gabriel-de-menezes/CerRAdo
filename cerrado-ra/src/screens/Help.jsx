import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { AR_MODEL_IDS, RECOGNIZABLE_NAMES } from '../lib/arInventory'
import { asset } from '../lib/assets'
import { storageIsPersistent } from '../lib/storage'
import { cardFileName, SPECIES } from '../lib/species'

const MODEL_NAMES = SPECIES.filter((animal) => AR_MODEL_IDS.has(animal.id)).map((animal) =>
  animal.nomeComum.toLowerCase()
)

export default function Help() {
  return (
    <Page variant="reading">
      <header className="screen-head">
        <PageTitle>Como usar</PageTitle>
        <p className="lead">
          Três passos, todos opcionais: comece por onde quiser. Não precisa de cadastro nem de
          instalar nada.
        </p>
      </header>

      <ol className="steps">
        <li>
          <h2 className="section-title">Escolha um animal no álbum</h2>
          <p>
            Abra a galeria 3D de qualquer um dos cinco. Arraste para girar e use dois dedos ou a
            roda do mouse para aproximar. Restaurar vista volta ao enquadramento inicial.
          </p>
          <p>
            No teclado, selecione o modelo e use as setas para girar, + e − para aproximar e 0 para
            restaurar.
          </p>
          <a className="text-button" href="#/album">
            Abrir o álbum
            <Icon name="arrow" size={20} />
          </a>
        </li>
        <li>
          <h2 className="section-title">Aponte a câmera para uma carta</h2>
          <p>
            Imprima ou abra a carta em outra tela, deixe-a plana num lugar bem iluminado e mantenha
            o celular parado. A câmera reconhece a carta sozinha; não é preciso escolher o animal.
          </p>
          <a className="text-button" href="#/camera">
            Abrir a câmera
            <Icon name="arrow" size={20} />
          </a>
        </li>
        <li>
          <h2 className="section-title">Leia as fichas e faça o quiz</h2>
          <p>
            Cada ficha pode ser lida em voz alta. O quiz final tem uma pergunta sobre cada animal e
            pode ser feito a qualquer momento.
          </p>
          <a className="text-button" href="#/quiz">
            Fazer o quiz
            <Icon name="arrow" size={20} />
          </a>
        </li>
      </ol>

      <section className="help-section" aria-labelledby="ajuda-cartas">
        <h2 id="ajuda-cartas" className="section-title">
          As cinco cartas
        </h2>
        <p>Baixe as imagens ou imprima todas de uma vez, em papel comum.</p>
        <ul className="download-list">
          {SPECIES.map((animal) => (
            <li key={animal.id}>
              <a href={asset(animal.carta)} download={cardFileName(animal)}>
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
            Imprimir as cinco cartas
          </a>
        </div>
      </section>

      <section className="help-section" aria-labelledby="ajuda-camera">
        <h2 id="ajuda-camera" className="section-title">
          Câmera e privacidade
        </h2>
        <p>
          A câmera só liga quando você toca em Abrir câmera e desliga quando você sai da tela ou
          troca de aba. A imagem é processada no seu aparelho e nada é enviado. Uma foto só é
          tirada quando você toca em Tirar foto e fica no aparelho até você escolher Salvar foto
          ou, quando o navegador permite, Compartilhar.
        </p>
        {RECOGNIZABLE_NAMES.length > 0 && RECOGNIZABLE_NAMES.length < SPECIES.length && (
          <p>
            Nesta versão, a câmera reconhece {RECOGNIZABLE_NAMES.length === 1 ? 'a carta' : 'as cartas'}{' '}
            de: {RECOGNIZABLE_NAMES.join(', ')}. As outras cartas ficam para uma próxima versão.
          </p>
        )}
        {MODEL_NAMES.length < RECOGNIZABLE_NAMES.length && (
          <p>
            Ao reconhecer uma carta, a câmera mostra o nome do animal e o botão Informações, com a
            ficha resumida e a leitura em voz alta.{' '}
            {MODEL_NAMES.length > 0
              ? `Por enquanto, só ${MODEL_NAMES.length === 1 ? 'o modelo 3D de' : 'os modelos 3D de'} ${MODEL_NAMES.join(', ')} ${MODEL_NAMES.length === 1 ? 'está pronto' : 'estão prontos'}; `
              : 'Os modelos 3D ainda estão em preparação; '}
            nas outras cartas aparece uma forma neutra com o aviso Modelo 3D em preparação. Para
            registrar esses animais no álbum, use Registrar no álbum na ficha.
          </p>
        )}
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
