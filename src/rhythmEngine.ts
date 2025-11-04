import { DrumMachine } from './drumMachine'
import { AccompanimentPlayer } from './accompaniment'
import { getDrumPatternForRhythm, createDrumPatternForBeats } from './drumPatterns'

export class RhythmEngine {
  private drumMachine: DrumMachine
  private accompaniment: AccompanimentPlayer
  private isDrumsEnabled: boolean = false
  private currentDrumLoop: number | null = null

  constructor(drumMachine: DrumMachine, accompaniment: AccompanimentPlayer) {
    this.drumMachine = drumMachine
    this.accompaniment = accompaniment
  }

  setDrumsEnabled(enabled: boolean): void {
    this.isDrumsEnabled = enabled
  }

  async playDrumPattern(rhythmName: string, bpm: number, measures: number = 1): Promise<void> {
    if (!this.isDrumsEnabled) return

    const pattern = getDrumPatternForRhythm(rhythmName)
    if (!pattern) return

    const timedPattern = createDrumPatternForBeats(bpm, pattern)
    const patternDuration = timedPattern.duration * (60 / bpm) * 1000

    for (let measure = 0; measure < measures; measure++) {
      timedPattern.pattern.forEach(hit => {
        setTimeout(() => {
          this.drumMachine.playVoice(hit.voice, hit.velocity)
        }, (hit.time * 1000) + (measure * patternDuration))
      })
    }
  }

  async playBassLine(rootNote: string, duration: number): Promise<void> {
    this.accompaniment.playBassNote(rootNote, duration)
  }

  async playChordAccompaniment(chordNotes: string[], duration: number, style: 'block' | 'arpeggio' = 'block', bpm?: number): Promise<void> {
    if (style === 'block') {
      this.accompaniment.playPianoChord(chordNotes, duration)
      this.accompaniment.playRhodesChord(chordNotes, duration)
      this.accompaniment.playGuitarChord(chordNotes, duration)
    } else if (style === 'arpeggio' && bpm) {
      this.accompaniment.playGuitarArpeggio(chordNotes, bpm)
    }
  }

  stop(): void {
    this.drumMachine.stopAll()
    this.accompaniment.stopAll()
    if (this.currentDrumLoop !== null) {
      clearInterval(this.currentDrumLoop)
      this.currentDrumLoop = null
    }
  }
}
