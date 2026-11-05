import { useEffect, useId, useRef, useState } from 'react'
import Icon from '../components/Icon'
import Page, { PageTitle } from '../components/Page'
import { FONT_SIZES } from '../hooks/usePreferences'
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
    setMessage('O álbum foi apagado.')
  }

  return (
    <Page variant="narrow">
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
          <Check
            checked={preferences.highContrast}
            onChange={set('highContrast')}
            hint="Texto mais escuro, fundo mais claro e contornos mais fortes."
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
                hint="Mostra na tela o trecho que está sendo lido, com o mesmo texto da ficha."
              >
                Mostrar legendas da leitura
              </Check>
              <p className="setting__note">Voz sintetizada pelo navegador, não gravada.</p>
            </>
          ) : (
            <p className="setting__unavailable">Leitura em voz alta não disponível neste navegador.</p>
          )}

          <h3 className="setting__subtitle">Ambiente e efeitos</h3>
          {webAudioSupported ? (
            <>
              <Check
                checked={preferences.ambientOn}
                onChange={setSound('ambientOn')}
                hint="Vento suave sintetizado no aparelho. Para quando a página fica oculta."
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
                hint="Toques curtos ao responder o quiz e ao registrar um animal no álbum."
              >
                Tocar efeitos discretos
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
              Som ambiente e efeitos não disponíveis neste navegador.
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
            Girar o modelo devagar ao abrir a galeria 3D
          </Check>
        </fieldset>

        <section className="setting" aria-labelledby="progresso">
          <h2 id="progresso" ref={progressTitleRef} tabIndex={-1} className="section-title">
            Progresso do álbum
          </h2>
          <p>
            {albumCount === 0
              ? 'Nenhum animal registrado.'
              : `${albumCount} ${albumCount === 1 ? 'animal registrado' : 'animais registrados'}.`}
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
