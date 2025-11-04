import * as Tone from 'tone'

export type AccompanimentInstrument = 'bass' | 'piano' | 'rhodes' | 'guitar'

export interface AccompanimentNote {
  note: string
  time: number
  duration: string
  velocity: number
}

export class AccompanimentPlayer {
  private bass: Tone.Synth
  private piano: Tone.PolySynth
  private rhodes: Tone.PolySynth
  private guitar: Tone.PolySynth
  private bassVolume: Tone.Volume
  private pianoVolume: Tone.Volume
  private rhodesVolume: Tone.Volume
  private guitarVolume: Tone.Volume
  private isInitialized = false
  private activeInstruments: Set<AccompanimentInstrument> = new Set()

  constructor() {
    this.bassVolume = new Tone.Volume(-8).toDestination()
    this.pianoVolume = new Tone.Volume(-12).toDestination()
    this.rhodesVolume = new Tone.Volume(-10).toDestination()
    this.guitarVolume = new Tone.Volume(-10).toDestination()

    this.bass = new Tone.Synth({
      oscillator: {
        type: 'triangle'
      },
      envelope: {
        attack: 0.01,
        decay: 0.3,
        sustain: 0.5,
        release: 0.8
      },
      volume: 0
    }).connect(this.bassVolume)

    this.piano = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'triangle'
      },
      envelope: {
        attack: 0.005,
        decay: 0.2,
        sustain: 0.3,
        release: 1.2
      },
      volume: 0
    }).connect(this.pianoVolume)

    this.rhodes = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 3,
      modulationIndex: 10,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.01,
        decay: 0.5,
        sustain: 0.3,
        release: 1
      },
      modulation: { type: 'square' },
      modulationEnvelope: {
        attack: 0.01,
        decay: 0.3,
        sustain: 0.1,
        release: 0.2
      },
      volume: 0
    }).connect(this.rhodesVolume)

    this.guitar = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'triangle'
      },
      envelope: {
        attack: 0.008,
        decay: 0.3,
        sustain: 0.2,
        release: 1.5
      },
      volume: 0
    }).connect(this.guitarVolume)
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return
    await Tone.start()
    this.isInitialized = true
  }

  enableInstrument(instrument: AccompanimentInstrument, enabled: boolean): void {
    if (enabled) {
      this.activeInstruments.add(instrument)
    } else {
      this.activeInstruments.delete(instrument)
    }
  }

  isInstrumentEnabled(instrument: AccompanimentInstrument): boolean {
    return this.activeInstruments.has(instrument)
  }

  playBassNote(note: string, duration: number): void {
    if (!this.activeInstruments.has('bass')) return

    const noteWithOctave = note.includes('1') || note.includes('2') || note.includes('3') ? note : `${note}1`
    this.bass.triggerAttackRelease(noteWithOctave, duration)
  }

  playPianoChord(notes: string[], duration: number): void {
    if (!this.activeInstruments.has('piano')) return

    const notesWithOctave = notes.map(note =>
      note.includes('3') || note.includes('4') || note.includes('5') ? note : `${note}4`
    )
    this.piano.triggerAttackRelease(notesWithOctave, duration)
  }

  playRhodesChord(notes: string[], duration: number): void {
    if (!this.activeInstruments.has('rhodes')) return

    const notesWithOctave = notes.map(note =>
      note.includes('3') || note.includes('4') || note.includes('5') ? note : `${note}4`
    )
    this.rhodes.triggerAttackRelease(notesWithOctave, duration)
  }

  playGuitarChord(notes: string[], duration: number, velocity: number = 1): void {
    if (!this.activeInstruments.has('guitar')) return

    const notesWithOctave = notes.map(note =>
      note.includes('3') || note.includes('4') || note.includes('5') ? note : `${note}3`
    )
    this.guitar.triggerAttackRelease(notesWithOctave, duration, undefined, velocity)
  }

  playGuitarArpeggio(notes: string[], bpm: number): void {
    if (!this.activeInstruments.has('guitar')) return

    const noteDelay = (60 / bpm) / notes.length
    const notesWithOctave = notes.map(note =>
      note.includes('3') || note.includes('4') || note.includes('5') ? note : `${note}3`
    )

    notesWithOctave.forEach((note, index) => {
      setTimeout(() => {
        this.guitar.triggerAttackRelease(note, '8n', undefined, 0.7)
      }, noteDelay * 1000 * index)
    })
  }

  playChordWithRhythm(notes: string[], beatDuration: number, beatsPerMeasure: number): void {
    const chordNotes = notes.map(n => n.replace(/[0-9]/g, ''))
    const duration = (beatDuration * beatsPerMeasure) / 1000

    if (this.activeInstruments.has('piano')) {
      this.playPianoChord(chordNotes, duration)
    }
    if (this.activeInstruments.has('rhodes')) {
      this.playRhodesChord(chordNotes, duration)
    }
    if (this.activeInstruments.has('guitar')) {
      this.playGuitarChord(chordNotes, duration)
    }
  }

  setVolume(instrument: AccompanimentInstrument, volume: number): void {
    const normalizedVolume = Math.max(0.01, Math.min(1, volume))
    const dbVolume = Tone.gainToDb(normalizedVolume)

    switch (instrument) {
      case 'bass':
        this.bassVolume.volume.value = dbVolume
        break
      case 'piano':
        this.pianoVolume.volume.value = dbVolume
        break
      case 'rhodes':
        this.rhodesVolume.volume.value = dbVolume
        break
      case 'guitar':
        this.guitarVolume.volume.value = dbVolume
        break
    }
  }

  stopAll(): void {
    this.bass.triggerRelease()
    this.piano.releaseAll()
    this.rhodes.releaseAll()
    this.guitar.releaseAll()
  }

  dispose(): void {
    this.stopAll()
    this.bass.dispose()
    this.piano.dispose()
    this.rhodes.dispose()
    this.guitar.dispose()
    this.bassVolume.dispose()
    this.pianoVolume.dispose()
    this.rhodesVolume.dispose()
    this.guitarVolume.dispose()
  }
}
