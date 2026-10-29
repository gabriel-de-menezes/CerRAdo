import { useState } from 'react'
import Splash from './screens/Splash'
import Menu from './screens/Menu'
import Tutorial from './screens/Tutorial'
import AR from './screens/AR'
import Album from './screens/Album'
import Quiz from './screens/Quiz'
import Gallery from './screens/Gallery'
import Settings from './screens/Settings'
import Credits from './screens/Credits'
import { useAlbum } from './hooks/useAlbum'
import { useAudio } from './hooks/useAudio'
import './App.css'

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('splash')

  const { isUnlocked, unlockAnimal } = useAlbum()
  const {
    musicVolume,
    setMusicVolume,
    sfxVolume,
    setSfxVolume,
    isMuted,
    setIsMuted,
    playNarration,
    stopNarration,
  } = useAudio()

  const handleSplashFinish = () => {
    const seenTutorial = localStorage.getItem('cerrado_seen_tutorial')
    if (seenTutorial) {
      setCurrentScreen('menu')
    } else {
      setCurrentScreen('tutorial')
    }
  }

  const handleTutorialComplete = () => {
    try {
      localStorage.setItem('cerrado_seen_tutorial', 'true')
    } catch (e) {
      console.warn('Erro ao salvar seenTutorial:', e)
    }
    setCurrentScreen('gallery')
  }

  return (
    <main
      style={{
        width: '100vw',
        height: '100vh',
        minHeight: '100vh',
        overflowX: 'hidden',
        position: 'relative',
        backgroundColor: 'var(--color-dark-1, #2A2418)',
      }}
    >
      {currentScreen === 'splash' && (
        <Splash onFinish={handleSplashFinish} />
      )}

      {currentScreen === 'tutorial' && (
        <Tutorial onComplete={handleTutorialComplete} />
      )}

      {currentScreen === 'menu' && (
        <Menu onNavigate={(screen) => setCurrentScreen(screen)} />
      )}

      {currentScreen === 'ar' && (
        <AR
          onBack={() => {
            stopNarration()
            setCurrentScreen('menu')
          }}
          unlockAnimal={unlockAnimal}
          playNarration={playNarration}
        />
      )}

      {currentScreen === 'album' && (
        <Album
          onBack={() => setCurrentScreen('menu')}
          isUnlocked={isUnlocked}
        />
      )}

      {currentScreen === 'quiz' && (
        <Quiz onBack={() => setCurrentScreen('menu')} />
      )}

      {currentScreen === 'gallery' && (
        <Gallery onBack={() => setCurrentScreen('menu')} />
      )}

      {currentScreen === 'settings' && (
        <Settings
          onBack={() => setCurrentScreen('menu')}
          musicVolume={musicVolume}
          setMusicVolume={setMusicVolume}
          sfxVolume={sfxVolume}
          setSfxVolume={setSfxVolume}
          isMuted={isMuted}
          setIsMuted={setIsMuted}
        />
      )}

      {currentScreen === 'credits' && (
        <Credits onBack={() => setCurrentScreen('menu')} />
      )}
    </main>
  )
}
