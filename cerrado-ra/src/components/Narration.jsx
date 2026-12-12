import { useSpeech } from '../hooks/useSpeech'
import Icon from './Icon'

// Leitura em voz alta da ficha: áudios gravados com voz neural, com a voz
// sintetizada do navegador como reserva (useSpeech). As legendas repetem
// exatamente o trecho que está sendo lido.
export default function Narration({ segments, preferences, label = 'Ouvir a ficha' }) {
  const { muted, narrationVolume, captions } = preferences
  const speech = useSpeech({ volume: narrationVolume, muted })
  const speaking = speech.status === 'speaking'

  if (!speech.supported) {
    return <p className="narration__note">Este navegador não lê em voz alta.</p>
  }

  if (muted) {
    return (
      <p className="narration__note">
        <Icon name="speakerOff" size={20} />
        Som desligado. <a href="#/preferencias">Ligar em Preferências</a>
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
          {speaking ? 'Parar leitura' : label}
        </button>
        <p className="narration__note" role="status">
          {speech.status === 'error' ? 'Não deu para ler em voz alta agora.' : ''}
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
