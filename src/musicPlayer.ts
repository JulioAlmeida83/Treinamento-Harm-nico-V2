import { ToneInstrumentManager, type ToneInstrumentType, type EffectType } from './toneInstruments'
import { DrumMachine } from './drumMachine'
import { AccompanimentPlayer, type AccompanimentInstrument } from './accompaniment'

interface Note {
  name: string
  frequency: number
  pronunciation: string
}

export type ProgressionType = 'ascending' | 'descending' | 'both'
export type PlayMode = 'scale' | 'arpeggio' | 'chords'
export type TranspositionType = 'C' | 'Bb' | 'Eb'
export type WaveType = 'sine' | 'triangle' | 'square' | 'sawtooth'
export type InstrumentType = WaveType | 'organ' | 'bell' | ToneInstrumentType

export function removeOctave(note: string): string {
  return note.replace(/[0-9]/g, '')
}

export class MusicScalePlayer {
  private audioContext: AudioContext
  private masterGain: GainNode
  private waveType: OscillatorType = 'sine'
  private instrument: string = 'sine'
  private volume: number = 0.5
  private metronomeGain: GainNode
  private sustainEnabled: boolean = false
  private reverbEnabled: boolean = false
  private convolver: ConvolverNode | null = null
  private activeOscillators: OscillatorNode[] = []
  private activeGains: GainNode[] = []
  private toneManager: ToneInstrumentManager
  private useToneInstruments: boolean = false
  private activeEffects: Set<EffectType> = new Set()
  private drumMachine: DrumMachine
  private accompaniment: AccompanimentPlayer
  private drumsEnabled: boolean = false

  private notes: Record<string, Note> = {
    'C4': { name: 'C4', frequency: 261.63, pronunciation: 'Dó' },
    'C#4': { name: 'C#4', frequency: 277.18, pronunciation: 'Dó sustenido' },
    'Db4': { name: 'Db4', frequency: 277.18, pronunciation: 'Ré bemol' },
    'D4': { name: 'D4', frequency: 293.66, pronunciation: 'Ré' },
    'D#4': { name: 'D#4', frequency: 311.13, pronunciation: 'Ré sustenido' },
    'Eb4': { name: 'Eb4', frequency: 311.13, pronunciation: 'Mi bemol' },
    'E4': { name: 'E4', frequency: 329.63, pronunciation: 'Mi' },
    'E#4': { name: 'E#4', frequency: 349.23, pronunciation: 'Mi sustenido' },
    'F4': { name: 'F4', frequency: 349.23, pronunciation: 'Fá' },
    'F#4': { name: 'F#4', frequency: 369.99, pronunciation: 'Fá sustenido' },
    'Gb4': { name: 'Gb4', frequency: 369.99, pronunciation: 'Sol bemol' },
    'G4': { name: 'G4', frequency: 392.00, pronunciation: 'Sol' },
    'G#4': { name: 'G#4', frequency: 415.30, pronunciation: 'Sol sustenido' },
    'Ab4': { name: 'Ab4', frequency: 415.30, pronunciation: 'Lá bemol' },
    'A4': { name: 'A4', frequency: 440.00, pronunciation: 'Lá' },
    'A#4': { name: 'A#4', frequency: 466.16, pronunciation: 'Lá sustenido' },
    'Bb4': { name: 'Bb4', frequency: 466.16, pronunciation: 'Si bemol' },
    'B4': { name: 'B4', frequency: 493.88, pronunciation: 'Si' },
    'B#4': { name: 'B#4', frequency: 523.25, pronunciation: 'Si sustenido' },
    'Cb4': { name: 'Cb4', frequency: 493.88, pronunciation: 'Si bemol' },
    'C5': { name: 'C5', frequency: 523.25, pronunciation: 'Dó' },
    'C#5': { name: 'C#5', frequency: 554.37, pronunciation: 'Dó sustenido' },
    'Db5': { name: 'Db5', frequency: 554.37, pronunciation: 'Ré bemol' },
    'D5': { name: 'D5', frequency: 587.33, pronunciation: 'Ré' },
    'D#5': { name: 'D#5', frequency: 622.25, pronunciation: 'Ré sustenido' },
    'E5': { name: 'E5', frequency: 659.25, pronunciation: 'Mi' },
    'E#5': { name: 'E#5', frequency: 698.46, pronunciation: 'Mi sustenido' },
    'F5': { name: 'F5', frequency: 698.46, pronunciation: 'Fá' },
    'F#5': { name: 'F#5', frequency: 739.99, pronunciation: 'Fá sustenido' },
    'G5': { name: 'G5', frequency: 783.99, pronunciation: 'Sol' },
    'G#5': { name: 'G#5', frequency: 830.61, pronunciation: 'Sol sustenido' },
    'Ab5': { name: 'Ab5', frequency: 830.61, pronunciation: 'Lá bemol' },
    'A5': { name: 'A5', frequency: 880.00, pronunciation: 'Lá' },
    'A#5': { name: 'A#5', frequency: 932.33, pronunciation: 'Lá sustenido' },
    'Bb5': { name: 'Bb5', frequency: 932.33, pronunciation: 'Si bemol' },
    'B5': { name: 'B5', frequency: 987.77, pronunciation: 'Si' },
    'Eb5': { name: 'Eb5', frequency: 622.25, pronunciation: 'Mi bemol' },
    'Gb5': { name: 'Gb5', frequency: 739.99, pronunciation: 'Sol bemol' },
    'Cb5': { name: 'Cb5', frequency: 987.77, pronunciation: 'Si bemol' }
  }

  private scales: Record<string, string[]> = {
    'C Major': ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    'Db Major': ['Db4', 'Eb4', 'F4', 'Gb4', 'Ab4', 'Bb4', 'C5', 'Db5'],
    'D Major': ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'],
    'Eb Major': ['Eb4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5', 'D5', 'Eb5'],
    'E Major': ['E4', 'F#4', 'G#4', 'A4', 'B4', 'C#5', 'D#5', 'E5'],
    'F Major': ['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5'],
    'Gb Major': ['Gb4', 'Ab4', 'Bb4', 'Cb5', 'Db5', 'Eb5', 'F5', 'Gb5'],
    'G Major': ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
    'Ab Major': ['Ab4', 'Bb4', 'C5', 'Db5', 'Eb5', 'F5', 'G5', 'Ab5'],
    'A Major': ['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G#5', 'A5'],
    'Bb Major': ['Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5', 'A5', 'Bb5'],
    'B Major': ['B4', 'C#5', 'D#5', 'E5', 'F#5', 'G#5', 'A#5', 'B5'],

    'A Minor (Natural)': ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'],
    'E Minor (Natural)': ['E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'],
    'D Minor (Natural)': ['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5'],
    'C Minor (Natural)': ['C4', 'D4', 'Eb4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5'],
    'G Minor (Natural)': ['G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5'],
    'B Minor (Natural)': ['B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5', 'B5'],

    'A Minor Harmonic': ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G#5', 'A5'],
    'E Minor Harmonic': ['E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D#5', 'E5'],
    'D Minor Harmonic': ['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C#5', 'D5'],
    'C Minor Harmonic': ['C4', 'D4', 'Eb4', 'F4', 'G4', 'Ab4', 'B4', 'C5'],
    'G Minor Harmonic': ['G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F#5', 'G5'],
    'B Minor Harmonic': ['B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A#5', 'B5'],

    'A Minor Melodic': ['A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G#5', 'A5'],
    'E Minor Melodic': ['E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D#5', 'E5'],
    'D Minor Melodic': ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C#5', 'D5'],
    'C Minor Melodic': ['C4', 'D4', 'Eb4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    'G Minor Melodic': ['G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
    'B Minor Melodic': ['B4', 'C#5', 'D5', 'E5', 'F#5', 'G#5', 'A#5', 'B5'],

    'C Ionian (Major)': ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    'D Dorian': ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'],
    'E Phrygian': ['E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'],
    'F Lydian': ['F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'],
    'G Mixolydian': ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    'A Aeolian (Minor)': ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'],
    'B Locrian': ['B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5'],

    'C Pentatonic Major': ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'],
    'G Pentatonic Major': ['G4', 'A4', 'B4', 'D5', 'E5', 'G5'],
    'D Pentatonic Major': ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5'],
    'A Pentatonic Major': ['A4', 'B4', 'C#5', 'E5', 'F#5', 'A5'],
    'E Pentatonic Major': ['E4', 'F#4', 'G#4', 'B4', 'C#5', 'E5'],

    'A Pentatonic Minor': ['A4', 'C5', 'D5', 'E5', 'G5', 'A5'],
    'E Pentatonic Minor': ['E4', 'G4', 'A4', 'B4', 'D5', 'E5'],
    'D Pentatonic Minor': ['D4', 'F4', 'G4', 'A4', 'C5', 'D5'],
    'C Pentatonic Minor': ['C4', 'Eb4', 'F4', 'G4', 'Bb4', 'C5'],
    'G Pentatonic Minor': ['G4', 'Bb4', 'C5', 'D5', 'F5', 'G5'],

    'C Blues': ['C4', 'Eb4', 'F4', 'Gb4', 'G4', 'Bb4', 'C5'],
    'G Blues': ['G4', 'Bb4', 'C5', 'Db5', 'D5', 'F5', 'G5'],
    'D Blues': ['D4', 'F4', 'G4', 'Ab4', 'A4', 'C5', 'D5'],
    'A Blues': ['A4', 'C5', 'D5', 'Eb5', 'E5', 'G5', 'A5'],
    'E Blues': ['E4', 'G4', 'A4', 'Bb4', 'B4', 'D5', 'E5']
  }

  constructor() {
    this.audioContext = new AudioContext()
    this.masterGain = this.audioContext.createGain()
    this.masterGain.connect(this.audioContext.destination)
    this.masterGain.gain.value = 0.3
    this.metronomeGain = this.audioContext.createGain()
    this.metronomeGain.connect(this.audioContext.destination)
    this.metronomeGain.gain.value = 0.5
    this.toneManager = new ToneInstrumentManager()
    this.drumMachine = new DrumMachine()
    this.accompaniment = new AccompanimentPlayer()
  }

  async resumeAudioContext(): Promise<void> {
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume()
    }
  }

  async playNote(noteNameOrFrequency: string | number, duration: number = 0.5, onStart?: () => void): Promise<void> {
    let frequency: number

    if (typeof noteNameOrFrequency === 'number') {
      frequency = noteNameOrFrequency
    } else {
      const note = this.notes[noteNameOrFrequency]
      if (!note) return
      frequency = note.frequency
    }

    if (onStart) {
      onStart()
    }

    if (this.useToneInstruments) {
      await this.toneManager.playNote(frequency, duration)
      return
    }

    await this.resumeAudioContext()

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    const filter = this.audioContext.createBiquadFilter()

    oscillator.frequency.value = frequency

    this.configureInstrument(oscillator, gainNode, filter, frequency)

    oscillator.connect(filter)
    filter.connect(gainNode)
    if (this.reverbEnabled && this.convolver) {
      gainNode.connect(this.convolver)
      this.convolver.connect(this.masterGain)
    } else {
      gainNode.connect(this.masterGain)
    }

    const now = this.audioContext.currentTime
    gainNode.gain.setValueAtTime(0, now)
    gainNode.gain.linearRampToValueAtTime(this.volume, now + 0.05)

    const releaseDuration = this.sustainEnabled ? duration * 1.5 : duration
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + releaseDuration)

    oscillator.start(now)
    oscillator.stop(now + releaseDuration)

    this.activeOscillators.push(oscillator)
    this.activeGains.push(gainNode)

    oscillator.onended = () => {
      const oscIndex = this.activeOscillators.indexOf(oscillator)
      if (oscIndex > -1) this.activeOscillators.splice(oscIndex, 1)
      const gainIndex = this.activeGains.indexOf(gainNode)
      if (gainIndex > -1) this.activeGains.splice(gainIndex, 1)
    }

    return new Promise(resolve => {
      setTimeout(resolve, duration * 1000)
    })
  }

  private getProgression(scale: string[], progression: ProgressionType): string[] {
    switch (progression) {
      case 'ascending':
        return scale
      case 'descending':
        return [...scale].reverse()
      case 'both':
        return [...scale, ...scale.slice(0, -1).reverse()]
    }
  }

  private getArpeggioNotes(scale: string[]): string[] {
    const arpeggio: string[] = []
    for (let i = 0; i < scale.length; i += 2) {
      arpeggio.push(scale[i])
    }
    if (arpeggio[arpeggio.length - 1] !== scale[scale.length - 1]) {
      arpeggio.push(scale[scale.length - 1])
    }
    return arpeggio
  }

  transposeNote(noteName: string, transposition: TranspositionType): string {
    if (transposition === 'C') return noteName

    const noteToSemitone: Record<string, number> = {
      'C': 0, 'C#': 1, 'Db': 1,
      'D': 2, 'D#': 3, 'Eb': 3,
      'E': 4, 'E#': 5, 'Fb': 4,
      'F': 5, 'F#': 6, 'Gb': 6,
      'G': 7, 'G#': 8, 'Ab': 8,
      'A': 9, 'A#': 10, 'Bb': 10,
      'B': 11, 'B#': 0, 'Cb': 11
    }

    const baseName = removeOctave(noteName)
    const octaveMatch = noteName.match(/[0-9]/)
    const octaveNumber = octaveMatch ? octaveMatch[0] : ''

    const semitone = noteToSemitone[baseName]
    if (semitone === undefined) return noteName

    let transposedSemitone = semitone
    if (transposition === 'Bb') {
      transposedSemitone = (semitone + 2) % 12
    } else if (transposition === 'Eb') {
      transposedSemitone = (semitone + 9) % 12
    }

    const letterNames = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
    const baseLetter = baseName[0]
    const baseLetterIndex = letterNames.indexOf(baseLetter)

    let targetLetterIndex = baseLetterIndex
    if (transposition === 'Bb') {
      targetLetterIndex = (baseLetterIndex + 1) % 7
    } else if (transposition === 'Eb') {
      targetLetterIndex = (baseLetterIndex + 5) % 7
    }

    const targetLetter = letterNames[targetLetterIndex]

    const naturalSemitones: Record<string, number> = {
      'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11
    }

    const naturalSemitone = naturalSemitones[targetLetter]
    const diff = (transposedSemitone - naturalSemitone + 12) % 12

    let transposedNote = targetLetter
    if (diff === 1) {
      transposedNote = targetLetter + '#'
    } else if (diff === 11) {
      transposedNote = targetLetter + 'b'
    }

    return octaveNumber ? transposedNote + octaveNumber : transposedNote
  }

  async playScale(
    scaleName: string,
    tempo: number = 500,
    progression: ProgressionType = 'ascending',
    mode: PlayMode = 'scale',
    transposition: TranspositionType = 'C',
    onNotePlay?: (note: string, pronunciation: string, writtenNote: string | undefined, noteDuration: number) => void
  ): Promise<void> {
    const baseScale = this.scales[scaleName]
    if (!baseScale) return

    let notesToPlay = mode === 'arpeggio'
      ? this.getArpeggioNotes(baseScale)
      : baseScale

    notesToPlay = this.getProgression(notesToPlay, progression)

    for (const noteName of notesToPlay) {
      const soundingNote = this.notes[noteName]
      if (!soundingNote) continue

      const writtenNoteName = this.transposeNote(noteName, transposition)
      const writtenNote = this.notes[writtenNoteName]
      const duration = tempo / 1000

      await this.playNote(noteName, duration, () => {
        if (onNotePlay) {
          if (transposition !== 'C' && writtenNote) {
            onNotePlay(soundingNote.name, soundingNote.pronunciation, writtenNote.name, duration)
          } else {
            onNotePlay(soundingNote.name, soundingNote.pronunciation, undefined, duration)
          }
        }
      })
    }
  }

  getScales(): string[] {
    return Object.keys(this.scales)
  }

  getNotePronunciation(noteName: string): string {
    return this.notes[noteName]?.pronunciation || ''
  }

  getNote(noteName: string): Note | undefined {
    return this.notes[noteName]
  }

  getScaleNotes(scaleName: string): string[] | undefined {
    return this.scales[scaleName]
  }

  speak(text: string, rate: number = 0.9): void {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'pt-BR'
      utterance.rate = rate
      utterance.pitch = 1.0
      speechSynthesis.speak(utterance)
    }
  }

  setWaveType(type: OscillatorType): void {
    this.waveType = type
  }

  getWaveType(): OscillatorType {
    return this.waveType
  }

  setSustain(enabled: boolean): void {
    this.sustainEnabled = enabled
  }

  setReverb(enabled: boolean): void {
    this.reverbEnabled = enabled
    if (enabled && !this.convolver) {
      this.convolver = this.audioContext.createConvolver()
      this.createReverbImpulse()
    }
  }

  private createReverbImpulse(): void {
    if (!this.convolver) return

    const sampleRate = this.audioContext.sampleRate
    const length = sampleRate * 2
    const impulse = this.audioContext.createBuffer(2, length, sampleRate)
    const leftChannel = impulse.getChannelData(0)
    const rightChannel = impulse.getChannelData(1)

    for (let i = 0; i < length; i++) {
      const decay = Math.exp(-i / (sampleRate * 0.5))
      leftChannel[i] = (Math.random() * 2 - 1) * decay
      rightChannel[i] = (Math.random() * 2 - 1) * decay
    }

    this.convolver.buffer = impulse
  }

  setInstrument(instrument: string) {
    this.instrument = instrument

    if (instrument.startsWith('tone-')) {
      this.useToneInstruments = true
      this.toneManager.setInstrument(instrument as ToneInstrumentType)
    } else {
      this.useToneInstruments = false
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume))
    this.toneManager.setVolume(volume)
  }

  setMetronomeVolume(volume: number) {
    this.metronomeGain.gain.value = Math.max(0, Math.min(1, volume))
  }

  stopAll(): void {
    this.toneManager.stopAll()
    this.stopRhythmSection()

    const now = this.audioContext.currentTime

    this.activeGains.forEach(gain => {
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(gain.gain.value, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.01)
    })

    this.activeOscillators.forEach(osc => {
      try {
        osc.stop(now + 0.01)
      } catch (e) {
        // Oscillator already stopped
      }
    })

    setTimeout(() => {
      this.activeOscillators = []
      this.activeGains = []
    }, 20)
  }

  playMetronomeClick(isAccent: boolean = false): void {
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.frequency.value = isAccent ? 1000 : 800
    oscillator.type = 'sine'

    oscillator.connect(gainNode)
    gainNode.connect(this.metronomeGain)

    const now = this.audioContext.currentTime
    const initialVolume = isAccent ? 0.5 : 0.3
    gainNode.gain.setValueAtTime(initialVolume, now)
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08)

    oscillator.start(now)
    oscillator.stop(now + 0.08)
  }

  private configureInstrument(
    oscillator: OscillatorNode,
    gainNode: GainNode,
    filter: BiquadFilterNode,
    frequency: number
  ) {
    filter.type = 'lowpass'

    switch (this.instrument) {
      case 'sine':
        oscillator.type = 'sine'
        filter.frequency.value = frequency * 8
        filter.Q.value = 1
        break

      case 'triangle':
        oscillator.type = 'triangle'
        filter.frequency.value = frequency * 10
        filter.Q.value = 2
        break

      case 'square':
        oscillator.type = 'square'
        filter.frequency.value = frequency * 6
        filter.Q.value = 1.5
        break

      case 'sawtooth':
        oscillator.type = 'sawtooth'
        filter.frequency.value = frequency * 8
        filter.Q.value = 1.2
        break

      case 'organ':
        oscillator.type = 'sine'
        const harmonic2 = this.audioContext.createOscillator()
        const harmonic2Gain = this.audioContext.createGain()
        harmonic2.type = 'sine'
        harmonic2.frequency.value = frequency * 2
        harmonic2Gain.gain.value = 0.5
        harmonic2.connect(harmonic2Gain)
        harmonic2Gain.connect(gainNode)
        harmonic2.start(this.audioContext.currentTime)
        harmonic2.stop(this.audioContext.currentTime + 2)
        filter.frequency.value = frequency * 12
        filter.Q.value = 0.8
        break

      case 'bell':
        oscillator.type = 'sine'
        const harmonic3 = this.audioContext.createOscillator()
        const harmonic5 = this.audioContext.createOscillator()
        harmonic3.type = 'sine'
        harmonic3.frequency.value = frequency * 3
        harmonic5.type = 'sine'
        harmonic5.frequency.value = frequency * 5
        const gain3 = this.audioContext.createGain()
        const gain5 = this.audioContext.createGain()
        gain3.gain.value = 0.3
        gain5.gain.value = 0.15
        harmonic3.connect(gain3)
        harmonic5.connect(gain5)
        gain3.connect(gainNode)
        gain5.connect(gainNode)
        harmonic3.start(this.audioContext.currentTime)
        harmonic5.start(this.audioContext.currentTime)
        harmonic3.stop(this.audioContext.currentTime + 2)
        harmonic5.stop(this.audioContext.currentTime + 2)
        filter.frequency.value = frequency * 15
        filter.Q.value = 0.5
        break

      default:
        oscillator.type = 'sine'
        filter.frequency.value = frequency * 8
        filter.Q.value = 1
    }
  }

  getTransposedScaleName(scaleName: string, transposition: TranspositionType): string {
    if (transposition === 'C') return scaleName

    const parts = scaleName.split(' ')
    const rootNote = parts[0]
    const scaleType = parts.slice(1).join(' ')

    const transposedRoot = this.transposeNote(rootNote, transposition)
    return `${transposedRoot} ${scaleType}`
  }

  speakSolfege(noteName: string, pronunciation: string, noteDuration: number, userSpeedMultiplier: number = 1.0): void {
    const note = this.notes[noteName]
    if (!note || !('speechSynthesis' in window)) {
      this.speak(pronunciation, 1.0)
      return
    }

    const utterance = new SpeechSynthesisUtterance(pronunciation)
    utterance.lang = 'pt-BR'

    const avgSyllableDuration = 0.15
    const syllableCount = pronunciation.length <= 2 ? 1 : 2
    const naturalDuration = avgSyllableDuration * syllableCount

    const autoCalculatedRate = naturalDuration / noteDuration
    const finalRate = autoCalculatedRate * userSpeedMultiplier
    utterance.rate = Math.max(0.5, Math.min(4, finalRate))

    const targetFreq = note.frequency
    const baseFreq = 261.63
    const semitones = 12 * Math.log2(targetFreq / baseFreq)
    const pitchShift = Math.pow(2, semitones / 12)
    utterance.pitch = Math.max(0.1, Math.min(2.0, pitchShift / 2))

    speechSynthesis.speak(utterance)
  }

  setEffect(effectType: EffectType, enabled: boolean): void {
    if (enabled) {
      this.activeEffects.add(effectType)
    } else {
      this.activeEffects.delete(effectType)
    }
    this.toneManager.setEffect(effectType, enabled)
  }

  getActiveEffects(): EffectType[] {
    return Array.from(this.activeEffects)
  }

  isUsingToneInstruments(): boolean {
    return this.useToneInstruments
  }

  getDrumMachine(): DrumMachine {
    return this.drumMachine
  }

  getAccompaniment(): AccompanimentPlayer {
    return this.accompaniment
  }

  setDrumsEnabled(enabled: boolean): void {
    this.drumsEnabled = enabled
  }

  isDrumsEnabled(): boolean {
    return this.drumsEnabled
  }

  setAccompanimentInstrument(instrument: AccompanimentInstrument, enabled: boolean): void {
    this.accompaniment.enableInstrument(instrument, enabled)
  }

  isAccompanimentInstrumentEnabled(instrument: AccompanimentInstrument): boolean {
    return this.accompaniment.isInstrumentEnabled(instrument)
  }

  setDrumVolume(volume: number): void {
    this.drumMachine.setVolume(volume)
  }

  setAccompanimentVolume(instrument: AccompanimentInstrument, volume: number): void {
    this.accompaniment.setVolume(instrument, volume)
  }

  async initializeRhythmSection(): Promise<void> {
    await this.drumMachine.initialize()
    await this.accompaniment.initialize()
  }

  stopRhythmSection(): void {
    this.drumMachine.stopAll()
    this.accompaniment.stopAll()
  }
}
