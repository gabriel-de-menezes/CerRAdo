import { useMemo } from 'react'
import animalsData from './data/animals.json'
import { useAlbum } from './hooks/useAlbum'
import { useHashRoute } from './hooks/useHashRoute'
import { usePreferences } from './hooks/usePreferences'
import { RouteChangeContext } from './lib/routeContext'
import Home from './screens/Home'
import Explore from './screens/Explore'
import Camera from './screens/Camera'
import Learn from './screens/Learn'
import Quiz from './screens/Quiz'
import Album from './screens/Album'
import Help from './screens/Help'
import Settings from './screens/Settings'
import Credits from './screens/Credits'

export default function App() {
  const { route, changes } = useHashRoute()
  const album = useAlbum()
  const { preferences, updatePreference } = usePreferences()

  // Nesta versão só o lobo-guará tem modelo 3D; as demais espécies seguem
  // nos dados para versões futuras.
  const animal = useMemo(() => animalsData.find((item) => item.disponivel) || animalsData[0], [])
  const availableAnimals = useMemo(() => animalsData.filter((item) => item.disponivel), [])
  const discovered = album.isUnlocked(animal.id)

  let screen
  switch (route) {
    case 'explorar':
      screen = (
        <Explore
          animal={animal}
          discovered={discovered}
          onModelLoaded={() => album.unlockAnimal(animal.id)}
          autoRotate={preferences.autoRotate}
        />
      )
      break
    case 'camera':
      screen = <Camera animal={animal} onModelShown={() => album.unlockAnimal(animal.id)} />
      break
    case 'ficha':
      screen = <Learn animal={animal} />
      break
    case 'quiz':
      screen = <Quiz animal={animal} discovered={discovered} />
      break
    case 'album':
      screen = <Album animals={availableAnimals} isUnlocked={album.isUnlocked} />
      break
    case 'como-usar':
      screen = <Help />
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
      screen = <Home animal={animal} discovered={discovered} />
  }

  return (
    <RouteChangeContext.Provider value={changes}>
      <a className="skip-link" href="#conteudo" onClick={skipToContent}>
        Pular para o conteúdo
      </a>
      <div key={route} className="screen">
        {screen}
      </div>
    </RouteChangeContext.Provider>
  )
}

// O link de pular não pode alterar o hash, que é usado pelo roteamento.
function skipToContent(event) {
  event.preventDefault()
  const main = document.getElementById('conteudo')
  const title = main?.querySelector('h1')
  ;(title || main)?.focus()
}
