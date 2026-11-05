import { useEffect, useRef, useState } from 'react'
import { soundUrl } from '../lib/resources'
import Icon from './Icon'

// Som real do animal, só quando o arquivo existe no inventário. Sem arquivo,
// um estado discreto avisa que o som está em preparação (sem botão).
export default function SpeciesSound({ animal, muted = false, volume = 1 }) {
  const url = soundUrl(animal)
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    return () => audio?.pause()
  }, [])

  if (!url) {
    return (
      <p className="resource-state">
        <Icon name="speakerOff" size={20} />
        Som do animal em preparação.
      </p>
    )
  }

  if (muted) {
    return (
      <p className="resource-state">
        <Icon name="speakerOff" size={20} />
        Som desligado. <a href="#/preferencias">Ativar em Preferências</a>
      </p>
    )
  }

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      audio.currentTime = 0
    } else {
      audio.volume = volume
      audio.play().catch(() => setPlaying(false))
    }
  }

  return (
    <div className="resource-state">
      <audio
        ref={audioRef}
        src={url}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button type="button" className="button button--quiet" onClick={toggle} aria-pressed={playing}>
        <Icon name={playing ? 'stop' : 'speaker'} />
        {playing ? 'Parar o som' : 'Ouvir o som do animal'}
      </button>
    </div>
  )
}
