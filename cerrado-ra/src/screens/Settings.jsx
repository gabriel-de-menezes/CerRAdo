import { useEffect, useId, useRef, useState } from 'react'
import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { FONT_SIZES, THEMES } from '../hooks/usePreferences'
import { speechSupported } from '../hooks/useSpeech'
import { applySoundFromGesture, playEffect, webAudioSupported } from '../lib/soundscape'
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

function Check({ checked, onChange, children, hint }) {
  const hintId = useId()
  return (
    <div className="check-field">
      <label className="check">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={hint ? hintId : undefined}
        />
        <span>{children}</span>
      </label>
      {hint && (
        <p id={hintId} className="setting__note">
          {hint}
        </p>
      )}
    </div>
  )
}

function Volume({ label, value, onChange, disabled }) {
  const id = useId()
  const percent = Math.round(value * 100)
  return (
    <div className="volume">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min="0"
        max="100"
        step="5"
        value={percent}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value) / 100)}
        aria-valuetext={`${percent}%`}
      />
      <output htmlFor={id}>{percent}%</output>
    </div>
  )
}

export default function Settings({ preferences, updatePreference, albumCount, onResetAlbum }) {
  const reducedMotion = useReducedMotion()
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')
  const resetButtonRef = useRef(null)
  const confirmButtonRef = useRef(null)
  const progressTitleRef = useRef(null)
  const wasConfirming = useRef(false)
  const set = (key) => (value) => updatePreference(key, value)
  // Sons: além de salvar, o áudio é preparado e ajustado aqui mesmo, dentro
  // do toque (exigência do iPhone); o efeito em App repete a mesma configuração.
  const setSound = (key) => (value) => {
    updatePreference(key, value)
    applySoundFromGesture({
      muted: preferences.muted,
      ambientOn: preferences.ambientOn,
      ambientVolume: preferences.ambientVolume,
      effectsOn: preferences.effectsOn,
      effectsVolume: preferences.effectsVolume,
      [key]: value,
    })
  }
  const { muted } = preferences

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
    setMessage('Pronto, álbum zerado.')
  }

  return (
    <Page variant="narrow">
      <header className="screen-head">
        <PageTitle>Preferências</PageTitle>
        <p className="lead">
          {storageIsPersistent
            ? 'Ajuste do seu jeito. Tudo fica salvo neste navegador.'
            : 'Ajuste do seu jeito. Este navegador não guarda as mudanças: elas valem até você fechar a página.'}
        </p>
      </header>

      <form className="settings" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="setting">
          <legend className="section-title">Leitura</legend>
          <p className="setting__label" id="tamanho-texto">
            Tamanho do texto
          </p>
          <div className="segmented" role="radiogroup" aria-labelledby="tamanho-texto">
            {FONT_SIZES.map((size) => (
              <label key={size.value} className={`segmented__option segmented__option--${size.value}`}>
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
          <p className="setting__label" id="tema">
            Tema
          </p>
          <div
            className="segmented"
            role="radiogroup"
            aria-labelledby="tema"
            aria-describedby="tema-nota"
          >
            {THEMES.map((theme) => (
              <label key={theme.value} className="segmented__option">
                <input
                  type="radio"
                  name="theme"
                  value={theme.value}
                  checked={preferences.theme === theme.value}
                  onChange={() => updatePreference('theme', theme.value)}
                />
                <span>{theme.label}</span>
              </label>
            ))}
          </div>
          <p id="tema-nota" className="setting__note">
            Noite deixa a tela escura, como o céu do Cerrado. Automático segue o modo claro ou
            escuro do aparelho.
          </p>
          <Check
            checked={preferences.highContrast}
            onChange={set('highContrast')}
            hint="Texto e fundo ainda mais contrastantes e contornos mais fortes."
          >
            Alto contraste
          </Check>
        </fieldset>

        <fieldset className="setting">
          <legend className="section-title">Som</legend>
          <Check
            checked={muted}
            onChange={setSound('muted')}
            hint="Silencia a leitura das fichas, o som ambiente e os efeitos."
          >
            Desligar todos os sons
          </Check>

          <h3 className="setting__subtitle">Leitura das fichas</h3>
          {speechSupported ? (
            <>
              <Volume
                label="Volume da leitura"
                value={preferences.narrationVolume}
                onChange={set('narrationVolume')}
                disabled={muted}
              />
              <Check
                checked={preferences.captions}
                onChange={set('captions')}
                hint="Mostra na tela o trecho que está sendo lido."
              >
                Mostrar legendas da leitura
              </Check>
            </>
          ) : (
            <p className="setting__unavailable">Este navegador não lê em voz alta.</p>
          )}

          <h3 className="setting__subtitle">Ambiente e efeitos</h3>
          {webAudioSupported ? (
            <>
              <Check
                checked={preferences.ambientOn}
                onChange={setSound('ambientOn')}
                hint="Um ventinho de fundo enquanto você explora."
              >
                Tocar som ambiente
              </Check>
              {preferences.ambientOn && (
                <Volume
                  label="Volume do ambiente"
                  value={preferences.ambientVolume}
                  onChange={setSound('ambientVolume')}
                  disabled={muted}
                />
              )}
              <Check
                checked={preferences.effectsOn}
                onChange={setSound('effectsOn')}
                hint="Sons curtos nos desafios e quando uma figurinha entra no álbum."
              >
                Tocar efeitos
              </Check>
              {preferences.effectsOn && (
                <div className="volume-row">
                  <Volume
                    label="Volume dos efeitos"
                    value={preferences.effectsVolume}
                    onChange={setSound('effectsVolume')}
                    disabled={muted}
                  />
                  {!muted && (
                    <button
                      type="button"
                      className="button button--quiet"
                      onClick={() => playEffect('register')}
                    >
                      <Icon name="play" />
                      Ouvir exemplo
                    </button>
                  )}
                </div>
              )}
              {muted && (preferences.ambientOn || preferences.effectsOn) && (
                <p className="setting__note">Os sons estão desligados acima.</p>
              )}
            </>
          ) : (
            <p className="setting__unavailable">
              Este navegador não toca som ambiente nem efeitos.
            </p>
          )}
        </fieldset>

        <fieldset className="setting">
          <legend className="section-title">Movimento</legend>
          <Check
            checked={preferences.autoRotate}
            onChange={set('autoRotate')}
            hint={
              reducedMotion
                ? 'Seu sistema pede movimento reduzido, por isso o modelo fica parado.'
                : 'O giro para assim que você toca no modelo.'
            }
          >
            Girar o animal devagar na tela 3D
          </Check>
        </fieldset>

        <section className="setting" aria-labelledby="progresso">
          <h2 id="progresso" ref={progressTitleRef} tabIndex={-1} className="section-title">
            Progresso do álbum
          </h2>
          <p>
            {albumCount === 0
              ? 'Seu álbum está vazio.'
              : `${albumCount} ${albumCount === 1 ? 'figurinha' : 'figurinhas'} no seu álbum.`}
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
              Recomeçar o álbum
            </button>
          ) : (
            <div className="confirm" role="group" aria-labelledby="confirmar-apagar">
              <p id="confirmar-apagar">Apagar todas as figurinhas? Não dá para desfazer.</p>
              <div className="actions">
                <button
                  ref={confirmButtonRef}
                  type="button"
                  className="button button--primary"
                  onClick={confirmReset}
                >
                  <Icon name="close" />
                  Apagar tudo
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
