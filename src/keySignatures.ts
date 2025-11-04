export interface KeySignature {
  key: string
  sharps: number
  flats: number
  accidentals: string[]
}

export const keySignatures: Record<string, KeySignature> = {
  'C Major': { key: 'C', sharps: 0, flats: 0, accidentals: [] },
  'G Major': { key: 'G', sharps: 1, flats: 0, accidentals: ['F#'] },
  'D Major': { key: 'D', sharps: 2, flats: 0, accidentals: ['F#', 'C#'] },
  'A Major': { key: 'A', sharps: 3, flats: 0, accidentals: ['F#', 'C#', 'G#'] },
  'E Major': { key: 'E', sharps: 4, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#'] },
  'B Major': { key: 'B', sharps: 5, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#', 'A#'] },
  'F# Major': { key: 'F#', sharps: 6, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#', 'A#', 'E#'] },
  'C# Major': { key: 'C#', sharps: 7, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'] },
  'F Major': { key: 'F', sharps: 0, flats: 1, accidentals: ['Bb'] },
  'Bb Major': { key: 'Bb', sharps: 0, flats: 2, accidentals: ['Bb', 'Eb'] },
  'Eb Major': { key: 'Eb', sharps: 0, flats: 3, accidentals: ['Bb', 'Eb', 'Ab'] },
  'Ab Major': { key: 'Ab', sharps: 0, flats: 4, accidentals: ['Bb', 'Eb', 'Ab', 'Db'] },
  'Db Major': { key: 'Db', sharps: 0, flats: 5, accidentals: ['Bb', 'Eb', 'Ab', 'Db', 'Gb'] },
  'Gb Major': { key: 'Gb', sharps: 0, flats: 6, accidentals: ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'] },
  'A Minor (Natural)': { key: 'Am', sharps: 0, flats: 0, accidentals: [] },
  'E Minor (Natural)': { key: 'Em', sharps: 1, flats: 0, accidentals: ['F#'] },
  'B Minor (Natural)': { key: 'Bm', sharps: 2, flats: 0, accidentals: ['F#', 'C#'] },
  'F# Minor (Natural)': { key: 'F#m', sharps: 3, flats: 0, accidentals: ['F#', 'C#', 'G#'] },
  'C# Minor (Natural)': { key: 'C#m', sharps: 4, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#'] },
  'G# Minor (Natural)': { key: 'G#m', sharps: 5, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#', 'A#'] },
  'D# Minor (Natural)': { key: 'D#m', sharps: 6, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#', 'A#', 'E#'] },
  'D Minor (Natural)': { key: 'Dm', sharps: 0, flats: 1, accidentals: ['Bb'] },
  'G Minor (Natural)': { key: 'Gm', sharps: 0, flats: 2, accidentals: ['Bb', 'Eb'] },
  'C Minor (Natural)': { key: 'Cm', sharps: 0, flats: 3, accidentals: ['Bb', 'Eb', 'Ab'] },
  'F Minor (Natural)': { key: 'Fm', sharps: 0, flats: 4, accidentals: ['Bb', 'Eb', 'Ab', 'Db'] },
  'Bb Minor (Natural)': { key: 'Bbm', sharps: 0, flats: 5, accidentals: ['Bb', 'Eb', 'Ab', 'Db', 'Gb'] },
  'Eb Minor (Natural)': { key: 'Ebm', sharps: 0, flats: 6, accidentals: ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'] },
  'A Minor Harmonic': { key: 'Am', sharps: 0, flats: 0, accidentals: [] },
  'E Minor Harmonic': { key: 'Em', sharps: 1, flats: 0, accidentals: ['F#'] },
  'B Minor Harmonic': { key: 'Bm', sharps: 2, flats: 0, accidentals: ['F#', 'C#'] },
  'D Minor Harmonic': { key: 'Dm', sharps: 0, flats: 1, accidentals: ['Bb'] },
  'G Minor Harmonic': { key: 'Gm', sharps: 0, flats: 2, accidentals: ['Bb', 'Eb'] },
  'C Minor Harmonic': { key: 'Cm', sharps: 0, flats: 3, accidentals: ['Bb', 'Eb', 'Ab'] },
  'A Minor Melodic': { key: 'Am', sharps: 0, flats: 0, accidentals: [] },
  'E Minor Melodic': { key: 'Em', sharps: 1, flats: 0, accidentals: ['F#'] },
  'B Minor Melodic': { key: 'Bm', sharps: 2, flats: 0, accidentals: ['F#', 'C#'] },
  'D Minor Melodic': { key: 'Dm', sharps: 0, flats: 1, accidentals: ['Bb'] },
  'G Minor Melodic': { key: 'Gm', sharps: 0, flats: 2, accidentals: ['Bb', 'Eb'] },
  'C Minor Melodic': { key: 'Cm', sharps: 0, flats: 3, accidentals: ['Bb', 'Eb', 'Ab'] },
  'C Ionian (Major)': { key: 'C', sharps: 0, flats: 0, accidentals: [] },
  'D Dorian': { key: 'Dm', sharps: 0, flats: 0, accidentals: [] },
  'E Phrygian': { key: 'Em', sharps: 0, flats: 0, accidentals: [] },
  'F Lydian': { key: 'F', sharps: 0, flats: 0, accidentals: [] },
  'G Mixolydian': { key: 'G', sharps: 0, flats: 0, accidentals: [] },
  'A Aeolian (Minor)': { key: 'Am', sharps: 0, flats: 0, accidentals: [] },
  'B Locrian': { key: 'Bm', sharps: 0, flats: 0, accidentals: [] },
  'C Pentatonic Major': { key: 'C', sharps: 0, flats: 0, accidentals: [] },
  'G Pentatonic Major': { key: 'G', sharps: 1, flats: 0, accidentals: ['F#'] },
  'D Pentatonic Major': { key: 'D', sharps: 2, flats: 0, accidentals: ['F#', 'C#'] },
  'A Pentatonic Major': { key: 'A', sharps: 3, flats: 0, accidentals: ['F#', 'C#', 'G#'] },
  'E Pentatonic Major': { key: 'E', sharps: 4, flats: 0, accidentals: ['F#', 'C#', 'G#', 'D#'] },
  'A Pentatonic Minor': { key: 'Am', sharps: 0, flats: 0, accidentals: [] },
  'E Pentatonic Minor': { key: 'Em', sharps: 0, flats: 0, accidentals: [] },
  'D Pentatonic Minor': { key: 'Dm', sharps: 0, flats: 0, accidentals: [] },
  'C Pentatonic Minor': { key: 'Cm', sharps: 0, flats: 3, accidentals: ['Bb', 'Eb', 'Ab'] },
  'G Pentatonic Minor': { key: 'Gm', sharps: 0, flats: 2, accidentals: ['Bb', 'Eb'] },
  'C Blues': { key: 'C', sharps: 0, flats: 0, accidentals: [] },
  'G Blues': { key: 'G', sharps: 0, flats: 0, accidentals: [] },
  'D Blues': { key: 'D', sharps: 0, flats: 0, accidentals: [] },
  'A Blues': { key: 'A', sharps: 0, flats: 0, accidentals: [] },
  'E Blues': { key: 'E', sharps: 0, flats: 0, accidentals: [] }
}

export function renderKeySignature(scaleName: string, transposition?: string, originalScaleName?: string): string {
  const signature = keySignatures[scaleName]

  if (!signature) {
    return '<div class="key-signature-placeholder">Sem armadura</div>'
  }

  const originalSignature = originalScaleName ? keySignatures[originalScaleName] : null
  const isTransposed = transposition && transposition !== 'C' && originalSignature

  if (isTransposed) {
    return `
      <div class="key-signature-split">
        <div class="key-section">
          <div class="key-label">Som Real</div>
          <div class="key-info">
            <strong>${originalSignature.key}</strong>
            <span class="accidental-count">${formatAccidentals(originalSignature)}</span>
          </div>
        </div>
        <div class="key-section">
          <div class="key-label">Seu Instrumento (${transposition})</div>
          <div class="key-info">
            <strong>${signature.key}</strong>
            <span class="accidental-count">${formatAccidentals(signature)}</span>
          </div>
        </div>
      </div>
    `
  }

  return `
    <div class="key-signature">
      <div class="key-info">
        <strong>${signature.key}</strong>
        <span class="accidental-count">${formatAccidentals(signature)}</span>
      </div>
    </div>
  `
}

function formatAccidentals(signature: KeySignature): string {
  if (signature.sharps === 0 && signature.flats === 0) {
    return 'Sem acidentes'
  }

  const accidentalType = signature.sharps > 0 ? 'sustenidos' : 'bemóis'
  const count = signature.sharps > 0 ? signature.sharps : signature.flats

  return `${count} ${accidentalType}: ${signature.accidentals.join(', ')}`
}
