// Funções puras do ciclo de vida da câmera de RA (sem DOM nem Three.js).

// Erro com um tipo conhecido pela tela da câmera.
export function arError(kind, cause) {
  const error = new Error(kind)
  error.arKind = kind
  if (cause) error.cause = cause
  return error
}

// Traduz qualquer falha para um dos tipos exibidos em Camera.jsx.
export function classifyArError(error) {
  if (error?.arKind) return error.arKind
  switch (error?.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return 'denied'
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return 'nocamera'
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'inuse'
    default:
      return 'error'
  }
}

// Verifica, antes de qualquer pedido de câmera, se o navegador pode abri-la.
export function cameraSupport(env) {
  if (!env.isSecureContext) return 'insecure'
  if (!env.mediaDevices?.getUserMedia) return 'unsupported'
  return 'ok'
}

// Rejeita com arError(kind) se a promessa não terminar a tempo. A promessa
// original continua; quem chama deve tratar resultados tardios.
export function withTimeout(promise, ms, kind = 'timeout') {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(arError(kind)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

// Encerra todas as faixas de um MediaStream (ou nada, se não houver).
export function stopStream(stream) {
  stream?.getTracks?.().forEach((track) => track.stop())
}
