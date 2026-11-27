import { readJSON, removeKey, writeJSON } from './storage'

// O tutorial do Lobito aparece uma vez, na primeira visita ao início.
const KEY = 'cerrado_ra_tutorial_visto'

export function tutorialSeen() {
  return readJSON(KEY, false, (value) => value === true)
}

export function markTutorialSeen() {
  writeJSON(KEY, true)
}

// "Rever o tutorial" em Como usar: esquece a marca e volta ao início.
export function replayTutorial() {
  removeKey(KEY)
  window.location.hash = '#/'
}
