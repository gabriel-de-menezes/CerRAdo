import animalsData from '../data/animals.json'

// As cinco espécies do guia, na ordem numerada das cartas (01 a 05).
export const SPECIES = animalsData
export const SPECIES_TOTAL = SPECIES.length

export function getSpecies(id) {
  return SPECIES.find((animal) => animal.id === id) || null
}

export function speciesNumber(animal) {
  return String(SPECIES.indexOf(animal) + 1).padStart(2, '0')
}

export function speciesHref(route, id) {
  return `#/${route}/${encodeURIComponent(id)}`
}

// Texto de abertura. Só o lobo-guará tem resumo próprio; nas demais espécies
// usa a primeira curiosidade já registrada nos dados.
export function speciesSummary(animal) {
  return animal.resumo || animal.curiosidades?.[0] || ''
}

// Seções da ficha. Quando a espécie não tem ficha escrita, monta as seções
// somente com campos já revisados em animals.json, sem acrescentar fatos.
export function speciesSheet(animal) {
  if (animal.ficha?.length) return animal.ficha
  const sections = [
    { titulo: 'O que come', texto: `${animal.dieta}.` },
    { titulo: 'Onde vive', texto: `${animal.habitat}.` },
  ]
  if (animal.hotspot) sections.push({ titulo: animal.hotspot.label, texto: animal.hotspot.info })
  sections.push({
    titulo: 'Conservação',
    texto: `Classificação: ${animal.statusConservacao}.`,
  })
  return sections
}

// Curiosidades que ainda não aparecem nas seções da ficha.
export function speciesFacts(animal) {
  return animal.curiosidades || []
}

// Trechos lidos em voz alta, na ordem em que aparecem na ficha.
export function narrationSegments(animal) {
  return [
    `${animal.nomeComum}.`,
    speciesSummary(animal),
    ...speciesSheet(animal).map((section) => `${section.titulo}. ${section.texto}`),
    ...(animal.ficha?.length ? [] : speciesFacts(animal).slice(1)),
  ].filter(Boolean)
}

export function cardFileName(animal) {
  return `carta-${animal.id}.png`
}
