// Chuva de triângulos (eco do low poly das cartas) nas cores do guia.
// Decorativa: some sozinha e, com "reduzir movimento", nem aparece.
const COLORS = ['#d9a32b', '#a6461f', '#5f6b2f', '#7a5a2e', '#e9c48a']
const PIECES = Array.from({ length: 28 }, (_, i) => {
  // Valores fixos por peça (sem aleatório a cada render).
  const seed = (i * 7919) % 97
  return {
    left: (i * 37) % 100,
    delay: (seed % 10) * 45,
    duration: 1100 + (seed % 7) * 120,
    drift: ((seed % 9) - 4) * 14,
    spin: 180 + (seed % 5) * 90,
    size: 8 + (seed % 4) * 3,
    color: COLORS[i % COLORS.length],
  }
})

export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((piece, index) => (
        <span
          key={index}
          style={{
            left: `${piece.left}%`,
            '--delay': `${piece.delay}ms`,
            '--duration': `${piece.duration}ms`,
            '--drift': `${piece.drift}px`,
            '--spin': `${piece.spin}deg`,
            '--size': `${piece.size}px`,
            '--color': piece.color,
          }}
        />
      ))}
    </div>
  )
}
