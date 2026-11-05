import { useCallback, useEffect, useMemo } from 'react'
import { useAlbum } from './hooks/useAlbum'
import { useHashRoute } from './hooks/useHashRoute'
import { usePreferences } from './hooks/usePreferences'
import { RouteContext } from './lib/routeContext'
import { configureSound, playEffect, unlockSound } from './lib/soundscape'
import { getSpecies } from './lib/species'
import Home from './screens/Home'
import Explore from './screens/Explore'
import Camera from './screens/Camera'
import Learn from './screens/Learn'
import Quiz from './screens/Quiz'
import Album from './screens/Album'
import Help from './screens/Help'
import PrintCards from './screens/PrintCards'
import Settings from './screens/Settings'
import Credits from './screens/Credits'

export default function App() {
  const routeState = useHashRoute()
  const { route, speciesId, missingId } = routeState
  const album = useAlbum()
  const { preferences, updatePreference } = usePreferences()
  // parseHash só devolve rotas de espécie com um ID válido.
  const animal = speciesId ? getSpecies(speciesId) : null

  useEffect(() => {
    configureSound({
      muted: preferences.muted,
      ambientOn: preferences.ambientOn,
      ambientVolume: preferences.ambientVolume,
      effectsOn: preferences.effectsOn,
      effectsVolume: preferences.effectsVolume,
    })
  }, [
    preferences.muted,
    preferences.ambientOn,
    preferences.ambientVolume,
    preferences.effectsOn,
    preferences.effectsVolume,
  ])

  // O navegador só libera áudio após um gesto da pessoa.
  useEffect(() => {
    const onGesture = () => unlockSound()
    window.addEventListener('pointerdown', onGesture)
    window.addEventListener('keydown', onGesture)
    return () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
    }
  }, [])

  const { isUnlocked, unlockAnimal } = album
  const register = useCallback(
    (id) => {
      if (!isUnlocked(id)) playEffect('register')
      unlockAnimal(id)
    },
    [isUnlocked, unlockAnimal]
  )

  const routeValue = useMemo(
    () => ({ route, speciesId, changes: routeState.changes }),
    [route, speciesId, routeState.changes]
  )

  let screen
  switch (route) {
    case 'explorar':
      screen = (
        <Explore
          animal={animal}
          discovered={isUnlocked(animal.id)}
          isUnlocked={isUnlocked}
          onModelLoaded={() => register(animal.id)}
          preferences={preferences}
        />
      )
      break
    case 'ficha':
      screen = (
        <Learn
          animal={animal}
          discovered={isUnlocked(animal.id)}
          isUnlocked={isUnlocked}
          onRegister={() => register(animal.id)}
          preferences={preferences}
        />
      )
      break
    case 'camera':
      screen = <Camera onModelShown={register} preferences={preferences} />
      break
    case 'quiz':
      screen = <Quiz />
      break
    case 'album':
      screen = <Album isUnlocked={isUnlocked} missingId={missingId} />
      break
    case 'como-usar':
      screen = <Help />
      break
    case 'imprimir':
      screen = <PrintCards />
      break
    case 'preferencias':
      screen = (
        <Settings
          preferences={preferences}
          updatePreference={updatePreference}
          albumCount={album.unlocked.length}
          onResetAlbum={album.resetAlbum}
        />
      )
      break
    case 'creditos':
      screen = <Credits />
      break
    default:
      screen = <Home count={album.unlocked.length} isUnlocked={isUnlocked} />
  }

  return (
    <RouteContext.Provider value={routeValue}>
      <a className="skip-link" href="#conteudo" onClick={skipToContent}>
        Pular para o conteúdo
      </a>
      {/* Rota + espécie na chave: trocar de animal recria a tela e zera seus estados. */}
      <div key={`${route}:${speciesId || missingId || ''}`} className="screen">
        {screen}
      </div>
    </RouteContext.Provider>
  )
}

// O link de pular não pode alterar o hash, que é usado pelo roteamento.
function skipToContent(event) {
  event.preventDefault()
  const main = document.getElementById('conteudo')
  const title = main?.querySelector('h1')
  ;(title || main)?.focus()
}
