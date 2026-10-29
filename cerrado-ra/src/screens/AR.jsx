import { useState } from 'react'
import ArScene from '../ar/ArScene'
import ArToolbar from '../components/ArToolbar'
import CuriosityPanel from '../components/CuriosityPanel'
import Hotspot from '../components/Hotspot'
import animalsData from '../data/animals.json'

export default function AR({ onBack, unlockAnimal, playNarration }) {
  const [activeAnimalIndex, setActiveAnimalIndex] = useState(0) // Padrão Lobo-guará
  const [isTracking, setIsTracking] = useState(false)
  const [showCuriosity, setShowCuriosity] = useState(true)
  const [activeHotspot, setActiveHotspot] = useState(null)
  const [soundActive, setSoundActive] = useState(true)

  const activeAnimal = animalsData[activeAnimalIndex] || animalsData[0]

  const handleTargetFound = (targetIndex) => {
    setIsTracking(true)
    setActiveAnimalIndex(targetIndex)
    if (animalsData[targetIndex]) {
      unlockAnimal(animalsData[targetIndex].id)
    }
  }

  const handleTargetLost = () => {
    setIsTracking(false)
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <ArToolbar
        animalName={activeAnimal.nomeComum}
        onBack={onBack}
        soundActive={soundActive}
        onToggleSound={() => setSoundActive(!soundActive)}
      />

      {/* Indicador de rastreamento sutil flutuante */}
      <div
        style={{
          position: 'absolute',
          top: '70px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: isTracking ? 'rgba(107, 122, 58, 0.9)' : 'rgba(166, 70, 31, 0.9)',
          color: '#fff',
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '0.75rem',
          fontWeight: 600,
          zIndex: 35,
          backdropFilter: 'blur(4px)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}
      >
        {isTracking ? '● Carta Reconhecida' : '○ Aponte para a carta impressa'}
      </div>

      <ArScene
        onTargetFound={handleTargetFound}
        onTargetLost={handleTargetLost}
      />

      <CuriosityPanel
        animal={activeAnimal}
        isOpen={showCuriosity}
        onClose={() => setShowCuriosity(!showCuriosity)}
        onPlayNarration={(audioSrc) => playNarration(audioSrc)}
      />

      <Hotspot
        hotspotData={activeHotspot}
        onClose={() => setActiveHotspot(null)}
      />
    </div>
  )
}
