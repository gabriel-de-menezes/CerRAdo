import { useSpeech } from '../hooks/useSpeech'
import Icon from './Icon'
import Lobito from './Lobito'

// Fala do Lobito: o personagem e um balão de texto. O texto é lido em voz
// alta só quando a pessoa toca em "Ouvir" (nunca sozinho).
// side: left (Lobito à esquerda) | right. compact: Lobito menor, balão enxuto.
export default function Guide({
  pose = 'idle',
  children,
  say,
  preferences,
  side = 'left',
  compact = false,
  live = false,
  className,
  actions,
}) {
  const speech = useSpeech({
    volume: preferences?.narrationVolume ?? 1,
    muted: preferences?.muted ?? false,
  })
  const speaking = speech.status === 'speaking'
  const canSpeak = Boolean(say) && speech.supported && !preferences?.muted
  const classes = ['guide', `guide--${side}`, compact && 'guide--compact', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <Lobito pose={pose} size={compact ? 64 : 96} className="guide__lobito" />
      <div className="guide__bubble" role={live ? 'status' : undefined}>
        <p className="guide__name" aria-hidden="true">
          Lobito
        </p>
        <div className="guide__text">{children}</div>
        {(canSpeak || actions) && (
          <div className="guide__actions">
            {actions}
            {canSpeak && (
              <button
                type="button"
                className="guide__listen"
                onClick={() => (speaking ? speech.stop() : speech.speak([say]))}
                aria-pressed={speaking}
              >
                <Icon name={speaking ? 'stop' : 'speaker'} size={18} />
                {speaking ? 'Parar' : 'Ouvir'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
