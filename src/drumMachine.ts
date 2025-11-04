import * as Tone from 'tone'

export type DrumVoice = 'kick' | 'snare' | 'hihat' | 'hihat_open' | 'tom_low' | 'tom_mid' | 'tom_high' | 'ride' | 'crash'

export interface DrumHit {
  voice: DrumVoice
  time: number
  velocity: number
}

export interface DrumPattern {
  name: string
  pattern: DrumHit[]
  duration: number
}

export class DrumMachine {
  private kick: Tone.MembraneSynth
  private snare: Tone.NoiseSynth
  private hihat: Tone.MetalSynth
  private hihatOpen: Tone.MetalSynth
  private tomLow: Tone.MembraneSynth
  private tomMid: Tone.MembraneSynth
  private tomHigh: Tone.MembraneSynth
  private ride: Tone.MetalSynth
  private crash: Tone.MetalSynth
  private volume: Tone.Volume
  private isInitialized = false
  private scheduledEvents: number[] = []

  constructor() {
    this.volume = new Tone.Volume(-6).toDestination()

    this.kick = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 10,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.001,
        decay: 0.4,
        sustain: 0.01,
        release: 0.4,
        attackCurve: 'exponential'
      }
    }).connect(this.volume)

    this.snare = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: {
        attack: 0.001,
        decay: 0.2,
        sustain: 0
      }
    }).connect(this.volume)

    this.hihat = new Tone.MetalSynth({
      envelope: {
        attack: 0.001,
        decay: 0.1,
        release: 0.01
      },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5
    }).connect(this.volume)

    this.hihatOpen = new Tone.MetalSynth({
      envelope: {
        attack: 0.001,
        decay: 0.3,
        release: 0.3
      },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5
    }).connect(this.volume)

    this.tomLow = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.001,
        decay: 0.3,
        sustain: 0.1,
        release: 0.3
      }
    }).connect(this.volume)

    this.tomMid = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.001,
        decay: 0.25,
        sustain: 0.1,
        release: 0.25
      }
    }).connect(this.volume)

    this.tomHigh = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.001,
        decay: 0.2,
        sustain: 0.1,
        release: 0.2
      }
    }).connect(this.volume)

    this.ride = new Tone.MetalSynth({
      envelope: {
        attack: 0.001,
        decay: 0.4,
        release: 0.4
      },
      harmonicity: 3.5,
      modulationIndex: 20,
      resonance: 3000,
      octaves: 1
    }).connect(this.volume)

    this.crash = new Tone.MetalSynth({
      envelope: {
        attack: 0.001,
        decay: 1,
        release: 2
      },
      harmonicity: 3,
      modulationIndex: 40,
      resonance: 2000,
      octaves: 2
    }).connect(this.volume)
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return
    await Tone.start()
    this.isInitialized = true
  }

  playVoice(voice: DrumVoice, velocity: number = 1): void {
    const adjustedVelocity = Math.max(0.1, Math.min(1, velocity))

    switch (voice) {
      case 'kick':
        this.kick.triggerAttackRelease('C1', '8n', Tone.now(), adjustedVelocity)
        break
      case 'snare':
        this.snare.triggerAttackRelease('16n', Tone.now(), adjustedVelocity)
        break
      case 'hihat':
        this.hihat.triggerAttackRelease('32n', Tone.now(), adjustedVelocity * 0.6)
        break
      case 'hihat_open':
        this.hihatOpen.triggerAttackRelease('8n', Tone.now(), adjustedVelocity * 0.5)
        break
      case 'tom_low':
        this.tomLow.triggerAttackRelease('G2', '8n', Tone.now(), adjustedVelocity)
        break
      case 'tom_mid':
        this.tomMid.triggerAttackRelease('C3', '8n', Tone.now(), adjustedVelocity)
        break
      case 'tom_high':
        this.tomHigh.triggerAttackRelease('F3', '8n', Tone.now(), adjustedVelocity)
        break
      case 'ride':
        this.ride.triggerAttackRelease('16n', Tone.now(), adjustedVelocity * 0.5)
        break
      case 'crash':
        this.crash.triggerAttackRelease('4n', Tone.now(), adjustedVelocity * 0.7)
        break
    }
  }

  playPattern(pattern: DrumPattern, startTime: number = Tone.now()): void {
    pattern.pattern.forEach(hit => {
      const eventId = Tone.Transport.schedule(() => {
        this.playVoice(hit.voice, hit.velocity)
      }, startTime + hit.time)
      this.scheduledEvents.push(eventId as unknown as number)
    })
  }

  stopPattern(): void {
    this.scheduledEvents.forEach(id => {
      Tone.Transport.clear(id)
    })
    this.scheduledEvents = []
  }

  setVolume(volume: number): void {
    this.volume.volume.value = Tone.gainToDb(Math.max(0.01, Math.min(1, volume)))
  }

  stopAll(): void {
    this.stopPattern()
    this.kick.triggerRelease()
    this.snare.triggerRelease()
    this.hihat.triggerRelease()
    this.hihatOpen.triggerRelease()
    this.tomLow.triggerRelease()
    this.tomMid.triggerRelease()
    this.tomHigh.triggerRelease()
    this.ride.triggerRelease()
    this.crash.triggerRelease()
  }

  dispose(): void {
    this.stopAll()
    this.kick.dispose()
    this.snare.dispose()
    this.hihat.dispose()
    this.hihatOpen.dispose()
    this.tomLow.dispose()
    this.tomMid.dispose()
    this.tomHigh.dispose()
    this.ride.dispose()
    this.crash.dispose()
    this.volume.dispose()
  }
}
