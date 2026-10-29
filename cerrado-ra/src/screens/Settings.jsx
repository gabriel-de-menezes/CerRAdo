import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { FONT_SIZES } from '../hooks/usePreferences'
import { speechSupported } from '../hooks/useSpeech'
import { storageIsPersistent } from '../lib/storage'

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  )
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return undefined
    const onChange = (event) => setReduced(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export default function Settings({ preferences, updatePreference, albumCount, onResetAlbum }) {
  const reducedMotion = useReducedMotion()
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')
  const resetButtonRef = useRef(null)
  const confirmButtonRef = useRef(null)
  const progressTitleRef = useRef(null)
  const wasConfirming = useRef(false)

  // Ao abrir a confirmação, o foco vai para ela; ao fechar, volta ao botão
  // de origem ou, se ele ficou desativado, ao título da seção.
  useEffect(() => {
    if (confirming) confirmButtonRef.current?.focus()
    else if (wasConfirming.current) {
      ;(albumCount > 0 ? resetButtonRef.current : progressTitleRef.current)?.focus()
    }
    wasConfirming.current = confirming
  }, [confirming, albumCount])

  const confirmReset = () => {
    onResetAlbum()
    setConfirming(false)
    setMessage('O álbum foi apagado.')
  }

  return (
    <Page back={{ href: '#/', label: 'Início' }} variant="narrow">
      <header className="screen-head">
        <PageTitle>Preferências</PageTitle>
        <p className="lead">
          {storageIsPersistent
            ? 'As mudanças valem na hora e ficam salvas neste navegador.'
            : 'As mudanças valem na hora. Este navegador bloqueou o armazenamento, então elas duram só até fechar a página.'}
        </p>
      </header>

      <form className="settings" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="setting">
          <legend className="section-title">Tamanho do texto</legend>
          <div className="segmented">
            {FONT_SIZES.map((size) => (
              <label key={size.value} className="segmented__option">
                <input
                  type="radio"
                  name="font-size"
                  value={size.value}
                  checked={preferences.fontSize === size.value}
                  onChange={() => updatePreference('fontSize', size.value)}
                />
                <span>{size.label}</span>
              </label>
            ))}
          </div>
          <p className="setting__note">Vale para todas as telas do guia.</p>
        </fieldset>

        <fieldset className="setting">
          <legend className="section-title">Movimento</legend>
          <label className="check">
            <input
              type="checkbox"
              checked={preferences.autoRotate}
              onChange={(event) => updatePreference('autoRotate', event.target.checked)}
            />
            <span>Girar o lobo devagar ao abrir o modelo 3D</span>
          </label>
          <p className="setting__note">
            {reducedMotion
              ? 'Seu sistema pede movimento reduzido, por isso o modelo fica parado.'
              : 'O giro para assim que você toca no modelo.'}
          </p>
        </fieldset>

        <section className="setting" aria-labelledby="leitura">
          <h2 id="leitura" className="section-title">
            Leitura em voz alta
          </h2>
          <p>
            {speechSupported
              ? 'Disponível. Na ficha do lobo-guará, toque em Ouvir a ficha para escutar o texto com a voz do seu navegador.'
              : 'Este navegador não oferece leitura em voz alta.'}
          </p>
        </section>

        <section className="setting" aria-labelledby="progresso">
          <h2 id="progresso" ref={progressTitleRef} tabIndex={-1} className="section-title">
            Progresso do álbum
          </h2>
          <p>
            {albumCount === 0
              ? 'Nenhuma espécie registrada.'
              : `${albumCount} ${albumCount === 1 ? 'espécie registrada' : 'espécies registradas'}.`}
          </p>
          {!confirming ? (
            <button
              ref={resetButtonRef}
              type="button"
              className="button button--quiet"
              onClick={() => {
                setMessage('')
                setConfirming(true)
              }}
              disabled={albumCount === 0}
            >
              Apagar progresso do álbum
            </button>
          ) : (
            <div className="confirm" role="group" aria-labelledby="confirmar-apagar">
              <p id="confirmar-apagar">Apagar o álbum? Essa ação não pode ser desfeita.</p>
              <div className="actions">
                <button
                  ref={confirmButtonRef}
                  type="button"
                  className="button button--primary"
                  onClick={confirmReset}
                >
                  <Icon name="close" />
                  Apagar álbum
                </button>
                <button
                  type="button"
                  className="button button--quiet"
                  onClick={() => setConfirming(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
          <p className="setting__note" role="status">
            {message}
          </p>
        </section>
      </form>
    </Page>
  )
}
