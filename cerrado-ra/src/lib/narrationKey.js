// Chave estável de um trecho narrado: o nome do arquivo de áudio em
// public/narracao/<chave>.mp3. O mesmo cálculo roda no navegador e no script
// que gera os áudios (scripts/gerar-narracoes.mjs).

export function normalizeSpeech(text) {
  return String(text).replace(/\s+/g, ' ').trim()
}

// cyrb53: hash de 53 bits, curto e sem dependências.
export function narrationKey(text) {
  const str = normalizeSpeech(text)
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

// Frases de um trecho. Falas montadas com números ou nomes (progresso da
// trilha, placar do desafio) têm áudio por frase, não pelo trecho inteiro.
export function splitSentences(text) {
  const parts = normalizeSpeech(text).match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []
  return parts.map((part) => part.trim()).filter(Boolean)
}
