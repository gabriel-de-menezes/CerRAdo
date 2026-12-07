import { useEffect, useMemo } from 'react'
import { useProgress } from './hooks/useProgress'
import { useHashRoute } from './hooks/useHashRoute'
import { usePreferences } from './hooks/usePreferences'
import { RouteContext } from './lib/routeContext'
import { ThemeContext } from './lib/themeContext'
import { configureSound, unlockSound } from './lib/soundscape'
import { getSpecies } from './lib/species'
import Home from './screens/Home'
import Explore from './screens/Explore'
import Camera from './screens/Camera'
import Learn from './screens/Learn'
import Challenge from './screens/Challenge'
import Quiz from './screens/Quiz'
import Album from './screens/Album'
import Help from './screens/Help'
import PrintCards from './screens/PrintCards'
import Settings from './screens/Settings'
import Credits from './screens/Credits'

export default function App() {
  const routeState = useHashRoute()
  const { route, speciesId, missingId } = routeState
  const album = useProgress()
  const { preferences, updatePreference, resolvedTheme } = usePreferences()

  // O botão do cabeçalho troca entre dia e noite escolhidos de vez (sai do
  // automático); a tela de Preferências continua oferecendo as três opções.
  const themeValue = useMemo(
    () => ({
      theme: resolvedTheme,
      toggleTheme: () => updatePreference('theme', resolvedTheme === 'night' ? 'day' : 'night'),
    }),
    [resolvedTheme, updatePreference]
  )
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

  // A figurinha só sai do desafio do animal (3 acertos em 5). Ver o modelo
  // na galeria ou escanear a carta na câmera não libera nada.
  const { isUnlocked, starsOf, recordQuiz } = album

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
          stars={starsOf(animal.id)}
          discovered={isUnlocked(animal.id)}
          isUnlocked={isUnlocked}
          preferences={preferences}
        />
      )
      break
    case 'ficha':
      screen = (
        <Learn
          animal={animal}
          stars={starsOf(animal.id)}
          discovered={isUnlocked(animal.id)}
          isUnlocked={isUnlocked}
          preferences={preferences}
        />
      )
      break
    case 'desafio':
      screen = (
        <Challenge
          animal={animal}
          stars={starsOf(animal.id)}
          onFinish={(correct) => recordQuiz(animal.id, correct)}
          preferences={preferences}
        />
      )
      break
    case 'camera':
      screen = <Camera preferences={preferences} />
      break
    case 'quiz':
      screen = <Quiz isUnlocked={isUnlocked} starsOf={starsOf} nextId={album.nextId} />
      break
    case 'album':
      screen = <Album isUnlocked={isUnlocked} starsOf={starsOf} missingId={missingId} />
      break
    case 'como-usar':
      screen = <Help preferences={preferences} />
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
      screen = (
        <Home
          count={album.unlocked.length}
          isUnlocked={isUnlocked}
          starsOf={starsOf}
          nextId={album.nextId}
          preferences={preferences}
        />
      )
  }

  return (
    <RouteContext.Provider value={routeValue}>
      <ThemeContext.Provider value={themeValue}>
        <a className="skip-link" href="#conteudo" onClick={skipToContent}>
          Pular para o conteúdo
        </a>
        {/* Rota + espécie na chave: trocar de animal recria a tela e zera seus estados. */}
        <div key={`${route}:${speciesId || missingId || ''}`} className="screen">
          {screen}
        </div>
      </ThemeContext.Provider>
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
