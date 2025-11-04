import * as Tone from 'tone'

export type ToneInstrumentType =
  | 'tone-piano'
  | 'tone-electric-piano'
  | 'tone-organ'
  | 'tone-guitar'
  | 'tone-bass'
  | 'tone-strings'
  | 'tone-brass'
  | 'tone-pad'
  | 'tone-lead'
  | 'tone-pluck'
  | 'tone-marimba'
  | 'tone-bells'

export type EffectType = 'reverb' | 'delay' | 'chorus' | 'phaser' | 'distortion' | 'none'

export interface InstrumentConfig {
  name: string
  category: 'keyboard' | 'guitar' | 'bass' | 'strings' | 'brass' | 'synth' | 'percussion'
  description: string
}

export const TONE_INSTRUMENTS: Record<ToneInstrumentType, InstrumentConfig> = {
  'tone-piano': { name: 'Piano de Concerto', category: 'keyboard', description: 'Piano acústico rico e expressivo' },
  'tone-electric-piano': { name: 'Piano Elétrico', category: 'keyboard', description: 'Rhodes vintage suave' },
  'tone-organ': { name: 'Órgão Hammond', category: 'keyboard', description: 'Órgão clássico com percussão' },
  'tone-guitar': { name: 'Guitarra Elétrica', category: 'guitar', description: 'Guitarra limpa e brilhante' },
  'tone-bass': { name: 'Baixo Elétrico', category: 'bass', description: 'Baixo profundo e encorpado' },
  'tone-strings': { name: 'Strings Sinfônicas', category: 'strings', description: 'Cordas orquestrais ricas' },
  'tone-brass': { name: 'Metais', category: 'brass', description: 'Trompetes e trombones potentes' },
  'tone-pad': { name: 'Pad Atmosférico', category: 'synth', description: 'Texturas suaves e envolventes' },
  'tone-lead': { name: 'Synth Lead', category: 'synth', description: 'Sintetizador melódico brilhante' },
  'tone-pluck': { name: 'Pizzicato', category: 'strings', description: 'Cordas dedilhadas' },
  'tone-marimba': { name: 'Marimba', category: 'percussion', description: 'Marimba quente e ressonante' },
  'tone-bells': { name: 'Sinos Tubulares', category: 'percussion', description: 'Sinos cristalinos' }
}

export class ToneInstrumentManager {
  private instruments: Map<ToneInstrumentType, Tone.PolySynth> = new Map()
  private currentInstrument: Tone.PolySynth | null = null
  private effectsChain: Tone.ToneAudioNode[] = []
  private reverb: Tone.Reverb | null = null
  private delay: Tone.FeedbackDelay | null = null
  private chorus: Tone.Chorus | null = null
  private phaser: Tone.Phaser | null = null
  private distortion: Tone.Distortion | null = null
  private volume: Tone.Volume
  private isInitialized = false

  constructor() {
    this.volume = new Tone.Volume(-6).toDestination()
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return
    await Tone.start()
    this.isInitialized = true
  }

  private createPianoSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: {
        attack: 0.005,
        decay: 0.2,
        sustain: 0.4,
        release: 1.5
      },
      volume: -8
    })
  }

  private createElectricPianoSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.FMSynth, {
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
      volume: -10
    })
  }

  private createOrganSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'sine8'
      },
      envelope: {
        attack: 0.01,
        decay: 0.1,
        sustain: 0.9,
        release: 0.3
      },
      volume: -12
    })
  }

  private createGuitarSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: {
        attack: 0.01,
        decay: 0.3,
        sustain: 0.2,
        release: 2
      },
      volume: -8
    })
  }

  private createBassSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sawtooth' },
      envelope: {
        attack: 0.01,
        decay: 0.2,
        sustain: 0.7,
        release: 0.8
      },
      volume: -6
    })
  }

  private createStringsSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sawtooth' },
      envelope: {
        attack: 0.3,
        decay: 0.2,
        sustain: 0.8,
        release: 1.5
      },
      volume: -10
    })
  }

  private createBrassSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'square' },
      envelope: {
        attack: 0.1,
        decay: 0.1,
        sustain: 0.7,
        release: 0.8
      },
      volume: -8
    })
  }

  private createPadSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'sine'
      },
      envelope: {
        attack: 1,
        decay: 0.5,
        sustain: 0.8,
        release: 2
      },
      volume: -12
    })
  }

  private createLeadSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sawtooth' },
      envelope: {
        attack: 0.01,
        decay: 0.1,
        sustain: 0.5,
        release: 0.3
      },
      volume: -6
    })
  }

  private createPluckSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: {
        attack: 0.002,
        decay: 0.4,
        sustain: 0.1,
        release: 0.5
      },
      volume: -8
    })
  }

  private createMarimbaSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 3.5,
      modulationIndex: 14,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.001,
        decay: 0.7,
        sustain: 0,
        release: 0.7
      },
      modulation: { type: 'triangle' },
      modulationEnvelope: {
        attack: 0.001,
        decay: 0.4,
        sustain: 0,
        release: 0.4
      },
      volume: -8
    })
  }

  private createBellsSynth(): Tone.PolySynth {
    return new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 8,
      modulationIndex: 12,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.001,
        decay: 2,
        sustain: 0.1,
        release: 3
      },
      modulation: { type: 'sine' },
      modulationEnvelope: {
        attack: 0.001,
        decay: 1.5,
        sustain: 0,
        release: 1.5
      },
      volume: -10
    })
  }

  getOrCreateInstrument(type: ToneInstrumentType): Tone.PolySynth {
    if (!this.instruments.has(type)) {
      let synth: Tone.PolySynth

      switch (type) {
        case 'tone-piano':
          synth = this.createPianoSynth()
          break
        case 'tone-electric-piano':
          synth = this.createElectricPianoSynth()
          break
        case 'tone-organ':
          synth = this.createOrganSynth()
          break
        case 'tone-guitar':
          synth = this.createGuitarSynth()
          break
        case 'tone-bass':
          synth = this.createBassSynth()
          break
        case 'tone-strings':
          synth = this.createStringsSynth()
          break
        case 'tone-brass':
          synth = this.createBrassSynth()
          break
        case 'tone-pad':
          synth = this.createPadSynth()
          break
        case 'tone-lead':
          synth = this.createLeadSynth()
          break
        case 'tone-pluck':
          synth = this.createPluckSynth()
          break
        case 'tone-marimba':
          synth = this.createMarimbaSynth()
          break
        case 'tone-bells':
          synth = this.createBellsSynth()
          break
        default:
          synth = this.createPianoSynth()
      }

      this.instruments.set(type, synth)
    }

    return this.instruments.get(type)!
  }

  setInstrument(type: ToneInstrumentType): void {
    if (this.currentInstrument) {
      this.currentInstrument.disconnect()
    }

    this.currentInstrument = this.getOrCreateInstrument(type)
    this.reconnectEffectsChain()
  }

  private reconnectEffectsChain(): void {
    if (!this.currentInstrument) return

    this.currentInstrument.disconnect()

    if (this.effectsChain.length > 0) {
      this.currentInstrument.connect(this.effectsChain[0])

      for (let i = 0; i < this.effectsChain.length - 1; i++) {
        this.effectsChain[i].disconnect()
        this.effectsChain[i].connect(this.effectsChain[i + 1])
      }

      this.effectsChain[this.effectsChain.length - 1].disconnect()
      this.effectsChain[this.effectsChain.length - 1].connect(this.volume)
    } else {
      this.currentInstrument.connect(this.volume)
    }
  }

  setEffect(effectType: EffectType, enabled: boolean): void {
    if (!enabled) {
      this.removeEffect(effectType)
      return
    }

    switch (effectType) {
      case 'reverb':
        if (!this.reverb) {
          this.reverb = new Tone.Reverb({ decay: 2.5, wet: 0.3 })
          this.reverb.generate()
        }
        this.addEffect(this.reverb)
        break

      case 'delay':
        if (!this.delay) {
          this.delay = new Tone.FeedbackDelay('8n', 0.4)
          this.delay.wet.value = 0.3
        }
        this.addEffect(this.delay)
        break

      case 'chorus':
        if (!this.chorus) {
          this.chorus = new Tone.Chorus(4, 2.5, 0.5)
          this.chorus.wet.value = 0.5
          this.chorus.start()
        }
        this.addEffect(this.chorus)
        break

      case 'phaser':
        if (!this.phaser) {
          this.phaser = new Tone.Phaser({
            frequency: 0.5,
            octaves: 3,
            baseFrequency: 350
          })
          this.phaser.wet.value = 0.5
        }
        this.addEffect(this.phaser)
        break

      case 'distortion':
        if (!this.distortion) {
          this.distortion = new Tone.Distortion(0.4)
          this.distortion.wet.value = 0.5
        }
        this.addEffect(this.distortion)
        break
    }
  }

  private addEffect(effect: Tone.ToneAudioNode): void {
    const index = this.effectsChain.indexOf(effect)
    if (index === -1) {
      this.effectsChain.push(effect)
      this.reconnectEffectsChain()
    }
  }

  private removeEffect(effectType: EffectType): void {
    let effect: Tone.ToneAudioNode | null = null

    switch (effectType) {
      case 'reverb':
        effect = this.reverb
        break
      case 'delay':
        effect = this.delay
        break
      case 'chorus':
        effect = this.chorus
        break
      case 'phaser':
        effect = this.phaser
        break
      case 'distortion':
        effect = this.distortion
        break
    }

    if (effect) {
      const index = this.effectsChain.indexOf(effect)
      if (index > -1) {
        this.effectsChain.splice(index, 1)
        this.reconnectEffectsChain()
      }
    }
  }

  async playNote(frequency: number, duration: number): Promise<void> {
    if (!this.currentInstrument) return
    await this.initialize()

    const note = Tone.Frequency(frequency, 'hz').toNote()
    this.currentInstrument.triggerAttackRelease(note, duration)

    return new Promise(resolve => {
      setTimeout(resolve, duration * 1000)
    })
  }

  setVolume(volume: number): void {
    this.volume.volume.value = Tone.gainToDb(volume)
  }

  stopAll(): void {
    this.currentInstrument?.releaseAll()
  }

  dispose(): void {
    this.instruments.forEach(instrument => instrument.dispose())
    this.instruments.clear()
    this.effectsChain.forEach(effect => effect.dispose())
    this.effectsChain = []
    this.reverb?.dispose()
    this.delay?.dispose()
    this.chorus?.dispose()
    this.phaser?.dispose()
    this.distortion?.dispose()
    this.volume.dispose()
  }
}
