export interface TunerNote {
  name: string
  frequency: number
  octave: number
}

export interface TunerState {
  isActive: boolean
  detectedNote: string | null
  detectedFrequency: number | null
  cents: number
  octave: number | null
}

export class ChromaticTuner {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private microphone: MediaStreamAudioSourceNode | null = null
  private dataArray: Float32Array | null = null
  private bufferLength: number = 0
  private rafId: number | null = null
  private isRunning: boolean = false
  private referenceFrequency: number = 440
  private onStateChange: ((state: TunerState) => void) | null = null
  private toneOscillator: OscillatorNode | null = null
  private toneGain: GainNode | null = null
  private isTonePlaying: boolean = false

  private noteStrings = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

  constructor() {}

  setReferenceFrequency(frequency: number) {
    this.referenceFrequency = frequency
  }

  setStateChangeCallback(callback: (state: TunerState) => void) {
    this.onStateChange = callback
  }

  async start(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false
        }
      })

      this.audioContext = new AudioContext()
      this.analyser = this.audioContext.createAnalyser()
      this.microphone = this.audioContext.createMediaStreamSource(stream)

      this.analyser.fftSize = 4096
      this.bufferLength = this.analyser.fftSize
      this.dataArray = new Float32Array(this.bufferLength)

      this.microphone.connect(this.analyser)

      this.isRunning = true
      this.detectPitch()

      return true
    } catch (error) {
      console.error('Erro ao acessar microfone:', error)
      return false
    }
  }

  stop() {
    this.isRunning = false

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }

    if (this.microphone) {
      this.microphone.disconnect()
      this.microphone = null
    }

    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }

    this.analyser = null
    this.dataArray = null

    if (this.onStateChange) {
      this.onStateChange({
        isActive: false,
        detectedNote: null,
        detectedFrequency: null,
        cents: 0,
        octave: null
      })
    }
  }

  private detectPitch() {
    if (!this.isRunning || !this.analyser || !this.dataArray) {
      return
    }

    const buffer = new Float32Array(this.bufferLength)
    this.analyser.getFloatTimeDomainData(buffer)

    const frequency = this.autoCorrelate(buffer, this.audioContext!.sampleRate)

    if (frequency > 0) {
      const note = this.frequencyToNote(frequency)
      const cents = this.getCents(frequency, note.frequency)

      if (this.onStateChange) {
        this.onStateChange({
          isActive: true,
          detectedNote: note.name,
          detectedFrequency: frequency,
          cents: cents,
          octave: note.octave
        })
      }
    } else {
      if (this.onStateChange) {
        this.onStateChange({
          isActive: true,
          detectedNote: null,
          detectedFrequency: null,
          cents: 0,
          octave: null
        })
      }
    }

    this.rafId = requestAnimationFrame(() => this.detectPitch())
  }

  private autoCorrelate(buffer: Float32Array, sampleRate: number): number {
    let size = buffer.length
    let maxSamples = Math.floor(size / 2)
    let bestOffset = -1
    let bestCorrelation = 0
    let rms = 0

    for (let i = 0; i < size; i++) {
      const val = buffer[i]
      rms += val * val
    }
    rms = Math.sqrt(rms / size)

    if (rms < 0.01) {
      return -1
    }

    let lastCorrelation = 1
    for (let offset = 1; offset < maxSamples; offset++) {
      let correlation = 0

      for (let i = 0; i < maxSamples; i++) {
        correlation += Math.abs(buffer[i] - buffer[i + offset])
      }

      correlation = 1 - correlation / maxSamples

      if (correlation > 0.9 && correlation > lastCorrelation) {
        const foundGoodCorrelation = correlation > bestCorrelation
        if (foundGoodCorrelation) {
          bestCorrelation = correlation
          bestOffset = offset
        }
      }

      lastCorrelation = correlation
    }

    if (bestCorrelation > 0.01) {
      const fundamentalFreq = sampleRate / bestOffset
      return fundamentalFreq
    }

    return -1
  }

  private frequencyToNote(frequency: number): TunerNote {
    const noteNum = 12 * (Math.log(frequency / this.referenceFrequency) / Math.log(2))
    const noteIndex = Math.round(noteNum) + 69
    const octave = Math.floor(noteIndex / 12) - 1
    const noteName = this.noteStrings[noteIndex % 12]
    const tuneFrequency = this.referenceFrequency * Math.pow(2, (noteIndex - 69) / 12)

    return {
      name: noteName,
      frequency: tuneFrequency,
      octave: octave
    }
  }

  private getCents(frequency: number, targetFrequency: number): number {
    return Math.floor(1200 * Math.log(frequency / targetFrequency) / Math.log(2))
  }

  isActive(): boolean {
    return this.isRunning
  }

  playReferenceTone(): void {
    if (this.isTonePlaying) {
      this.stopReferenceTone()
      return
    }

    if (!this.audioContext) {
      this.audioContext = new AudioContext()
    }

    this.toneOscillator = this.audioContext.createOscillator()
    this.toneGain = this.audioContext.createGain()

    this.toneOscillator.frequency.value = this.referenceFrequency
    this.toneOscillator.type = 'sine'

    this.toneGain.gain.value = 0.3

    this.toneOscillator.connect(this.toneGain)
    this.toneGain.connect(this.audioContext.destination)

    this.toneOscillator.start()
    this.isTonePlaying = true
  }

  stopReferenceTone(): void {
    if (this.toneOscillator) {
      this.toneOscillator.stop()
      this.toneOscillator.disconnect()
      this.toneOscillator = null
    }

    if (this.toneGain) {
      this.toneGain.disconnect()
      this.toneGain = null
    }

    this.isTonePlaying = false
  }

  isToneActive(): boolean {
    return this.isTonePlaying
  }
}
