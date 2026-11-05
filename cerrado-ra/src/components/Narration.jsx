import { useSpeech } from '../hooks/useSpeech'
import Icon from './Icon'

// Leitura em voz alta da ficha com a voz sintetizada do navegador. As
// legendas repetem exatamente o trecho que está sendo lido.
export default function Narration({ segments, preferences }) {
  const { muted, narrationVolume, captions } = preferences
  const speech = useSpeech({ volume: narrationVolume, muted })
  const speaking = speech.status === 'speaking'

  if (!speech.supported) {
    return <p className="narration__note">Leitura em voz alta não disponível neste navegador.</p>
  }

  if (muted) {
    return (
      <p className="narration__note">
        <Icon name="speakerOff" size={20} />
        Som desligado. <a href="#/preferencias">Ativar a leitura em Preferências</a>
      </p>
    )
  }

  return (
    <div className="narration">
      <div className="narration__row">
        <button
          type="button"
          className="button button--quiet"
          onClick={() => (speaking ? speech.stop() : speech.speak(segments))}
          aria-pressed={speaking}
        >
          <Icon name={speaking ? 'stop' : 'speaker'} />
          {speaking ? 'Parar leitura' : 'Ouvir a ficha'}
        </button>
        <p className="narration__note" role="status">
          {speech.status === 'error'
            ? 'O navegador não conseguiu ler o texto em voz alta.'
            : 'Voz sintetizada pelo navegador.'}
        </p>
      </div>
      {captions && speaking && speech.index >= 0 && (
        <p className="captions" aria-hidden="true">
          {segments[speech.index]}
        </p>
      )}
    </div>
  )
}
