export interface ChordProgression {
  name: string
  chords: string[]
}

export const chordProgressions: ChordProgression[] = [
  { name: 'I - ii - iii - IV - V - vi - vii° - I', chords: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii', 'I'] },
  { name: 'I - vii° - vi - V - IV - iii - ii - I', chords: ['I', 'vii', 'vi', 'V', 'IV', 'iii', 'ii', 'I'] },
  { name: 'I - IV - V - I', chords: ['I', 'IV', 'V', 'I'] },
  { name: 'ii - V - I', chords: ['ii', 'V', 'I'] },
  { name: 'I - IV - I - V', chords: ['I', 'IV', 'I', 'V'] },
  { name: 'I - iii - IV - iv', chords: ['I', 'iii', 'IV', 'iv'] },
  { name: 'I - IV - V - IV', chords: ['I', 'IV', 'V', 'IV'] },
  { name: 'ii - iii - IV - V', chords: ['ii', 'iii', 'IV', 'V'] },
  { name: 'vi - vii° - I', chords: ['vi', 'vii', 'I'] }
]

export function getChordForDegree(degree: string, scale: string[]): string {
  const romanNumerals: { [key: string]: number } = {
    'I': 0, 'i': 0,
    'II': 1, 'ii': 1,
    'III': 2, 'iii': 2,
    'IV': 3, 'iv': 3,
    'V': 4, 'v': 4,
    'VI': 5, 'vi': 5,
    'VII': 6, 'vii': 6,
    'bVII': 6
  }

  const degreeIndex = romanNumerals[degree]
  if (degreeIndex === undefined || !scale[degreeIndex]) {
    return degree
  }

  return scale[degreeIndex]
}

export function buildChordTriad(root: string, scale: string[]): string[] {
  const rootIndex = scale.indexOf(root)
  if (rootIndex === -1) return [root]

  const third = scale[(rootIndex + 2) % scale.length]
  const fifth = scale[(rootIndex + 4) % scale.length]

  return [root, third, fifth]
}

export interface ParsedChord {
  degree: string
  root: string
  quality: string
  extensions: string[]
  notes: string[]
}

export function parseChordDegree(degreeNotation: string): { baseDegree: string; quality: string; extensions: string[] } | null {
  const trimmed = degreeNotation.trim()
  if (!trimmed) return null

  const degreePattern = /^(bVII|VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(º|dim|\+|aug|m|M)?(maj7|7M|7|9|11|13|6|sus4|sus2|add9|m7b5|dim7)?(b5|#5|b9|#9|#11|b13)?$/i
  const match = trimmed.match(degreePattern)

  if (!match) return null

  const baseDegree = match[1]
  const qualityModifier = match[2] || ''
  const extension = match[3] || ''
  const alteration = match[4] || ''

  let quality = ''
  const extensions: string[] = []

  if (baseDegree === baseDegree.toLowerCase() || qualityModifier === 'm') {
    quality = 'm'
  } else if (qualityModifier === 'º' || qualityModifier === 'dim') {
    quality = 'º'
  } else if (qualityModifier === '+' || qualityModifier === 'aug') {
    quality = '+'
  }

  if (extension) {
    extensions.push(extension)
  }
  if (alteration) {
    extensions.push(alteration)
  }

  return { baseDegree: baseDegree.toUpperCase(), quality, extensions }
}

export function buildExtendedChord(root: string, scale: string[], _quality: string, extensions: string[]): string[] {
  const rootIndex = scale.indexOf(root)
  if (rootIndex === -1) return [root]

  const third = scale[(rootIndex + 2) % scale.length]
  const fifth = scale[(rootIndex + 4) % scale.length]
  let notes = [root, third, fifth]

  for (const ext of extensions) {
    const extLower = ext.toLowerCase()

    if (extLower === '7' || extLower.includes('7')) {
      const seventh = scale[(rootIndex + 6) % scale.length]
      if (!notes.includes(seventh)) {
        notes.push(seventh)
      }
    }

    if (extLower === 'maj7' || extLower === '7m') {
      const seventh = scale[(rootIndex + 6) % scale.length]
      if (!notes.includes(seventh)) {
        notes.push(seventh)
      }
    }

    if (extLower === '9' || extLower.includes('9')) {
      const ninth = scale[(rootIndex + 8) % scale.length]
      if (!notes.includes(ninth)) {
        notes.push(ninth)
      }
    }
  }

  return notes
}

export function getChordQuality(root: string, third: string, fifth: string): string {
  const noteMap: Record<string, number> = {
    'C': 0, 'C#': 1, 'Db': 1,
    'D': 2, 'D#': 3, 'Eb': 3,
    'E': 4, 'E#': 5, 'Fb': 4,
    'F': 5, 'F#': 6, 'Gb': 6,
    'G': 7, 'G#': 8, 'Ab': 8,
    'A': 9, 'A#': 10, 'Bb': 10,
    'B': 11, 'B#': 0, 'Cb': 11
  }

  const cleanNote = (note: string) => note.replace(/[0-9]/g, '')

  const rootIdx = noteMap[cleanNote(root)]
  const thirdIdx = noteMap[cleanNote(third)]
  const fifthIdx = noteMap[cleanNote(fifth)]

  if (rootIdx === undefined || thirdIdx === undefined || fifthIdx === undefined) return ''

  const thirdInterval = (thirdIdx - rootIdx + 12) % 12
  const fifthInterval = (fifthIdx - rootIdx + 12) % 12

  if (thirdInterval === 4 && fifthInterval === 7) return ''
  if (thirdInterval === 3 && fifthInterval === 7) return 'm'
  if (thirdInterval === 3 && fifthInterval === 6) return 'º'
  if (thirdInterval === 4 && fifthInterval === 8) return '+'

  return ''
}
