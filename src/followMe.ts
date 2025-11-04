import { MusicScalePlayer } from './musicPlayer'
import { applyRhythmPattern } from './rhythmPatterns'

export type GameState = 'ready' | 'playing' | 'listening' | 'correct' | 'wrong' | 'completed' | 'stopped'
export type GameMode = 'click' | 'instrument'

export class FollowMeGame {
  private musicPlayer: MusicScalePlayer
  private currentLevel: number = 2
  private maxLevel: number = 5
  private baseSequence: string[] = []
  private userSequence: string[] = []
  private state: GameState = 'ready'
  private availableNotes: string[] = []
  private onStateChange: ((state: GameState, level: number) => void) | null = null
  private isPlaying: boolean = false
  private gameMode: GameMode = 'click'
  private bpm: number = 120
  private rhythmPattern: number[] = [1]
  private metronomeEnabled: boolean = false
  private metronomeInterval: number | null = null

  constructor(musicPlayer: MusicScalePlayer) {
    this.musicPlayer = musicPlayer
  }

  setStateChangeCallback(callback: (state: GameState, level: number) => void) {
    this.onStateChange = callback
  }

  private updateState(newState: GameState) {
    this.state = newState
    if (this.onStateChange) {
      this.onStateChange(newState, this.currentLevel)
    }
  }

  setScale(scaleName: string) {
    const notes = this.musicPlayer.getScaleNotes(scaleName)
    if (notes) {
      this.availableNotes = notes
    }
  }

  getCurrentLevel(): number {
    return this.currentLevel
  }

  getState(): GameState {
    return this.state
  }

  setGameMode(mode: GameMode) {
    this.gameMode = mode
  }

  getGameMode(): GameMode {
    return this.gameMode
  }

  setBPM(bpm: number) {
    this.bpm = bpm
  }

  getBPM(): number {
    return this.bpm
  }

  setRhythmPattern(pattern: number[]) {
    this.rhythmPattern = pattern
  }

  setMetronomeEnabled(enabled: boolean) {
    this.metronomeEnabled = enabled
  }

  async startGame() {
    this.currentLevel = 2
    this.userSequence = []
    this.baseSequence = this.generateRandomSequence(this.maxLevel)
    this.isPlaying = true
    this.updateState('ready')

    if (this.gameMode === 'instrument' && this.metronomeEnabled) {
      this.startMetronome()
    }

    await this.playNextSequence()
  }

  private async playNextSequence() {
    if (!this.isPlaying) return

    this.userSequence = []
    this.updateState('playing')

    const sequenceToPlay = this.baseSequence.slice(0, this.currentLevel)

    if (this.gameMode === 'instrument') {
      await this.playSequenceWithPauses(sequenceToPlay)
    } else {
      await this.playSequence(sequenceToPlay)

      if (this.isPlaying) {
        this.updateState('listening')
      }
    }
  }

  private generateRandomSequence(length: number): string[] {
    const sequence: string[] = []
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * this.availableNotes.length)
      sequence.push(this.availableNotes[randomIndex])
    }
    return sequence
  }

  private async playSequence(sequence: string[]) {
    for (let i = 0; i < sequence.length; i++) {
      if (!this.isPlaying) break

      const note = sequence[i]
      await this.musicPlayer.playNote(note, 0.6)

      if (!this.isPlaying) break

      if (i < sequence.length - 1) {
        await this.delay(200)
      }
    }
  }

  private async playSequenceWithPauses(sequence: string[]) {
    const beatDuration = 60000 / this.bpm

    for (let i = 0; i < sequence.length; i++) {
      if (!this.isPlaying) break

      const note = sequence[i]
      const noteDuration = applyRhythmPattern(beatDuration, this.rhythmPattern, i)
      await this.musicPlayer.playNote(note, noteDuration / 1000)

      if (!this.isPlaying) break

      await this.delay(noteDuration)
    }

    this.updateState('listening')

    for (let i = 0; i < sequence.length; i++) {
      if (!this.isPlaying) break

      const noteDuration = applyRhythmPattern(beatDuration, this.rhythmPattern, i)
      await this.delay(noteDuration * 2)
    }

    await this.delay(beatDuration * 2)

    if (this.isPlaying) {
      if (this.currentLevel < this.maxLevel) {
        this.currentLevel++
        await this.playNextSequence()
      } else {
        this.updateState('completed')
        this.isPlaying = false
      }
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => {
      const checkInterval = 50
      let elapsed = 0

      const intervalId = setInterval(() => {
        elapsed += checkInterval

        if (!this.isPlaying || elapsed >= ms) {
          clearInterval(intervalId)
          resolve()
        }
      }, checkInterval)
    })
  }

  async playUserNote(note: string) {
    if (this.gameMode === 'instrument') {
      return
    }

    if (this.state !== 'listening') {
      return
    }

    await this.musicPlayer.playNote(note, 0.4)
    this.userSequence.push(note)

    const currentIndex = this.userSequence.length - 1
    const expectedSequence = this.baseSequence.slice(0, this.currentLevel)

    if (this.userSequence[currentIndex] !== expectedSequence[currentIndex]) {
      this.updateState('wrong')
      await this.delay(1000)
      if (this.isPlaying) {
        await this.playNextSequence()
      }
      return
    }

    if (this.userSequence.length === expectedSequence.length) {
      this.updateState('correct')
      await this.delay(1000)

      if (this.currentLevel < this.maxLevel) {
        this.currentLevel++
        if (this.isPlaying) {
          await this.playNextSequence()
        }
      } else {
        this.updateState('completed')
        this.isPlaying = false
      }
    }
  }

  async repeatSequence() {
    if (this.state === 'listening') {
      this.updateState('playing')
      const sequenceToPlay = this.baseSequence.slice(0, this.currentLevel)
      await this.playSequence(sequenceToPlay)
      if (this.isPlaying) {
        this.updateState('listening')
      }
    }
  }

  stop() {
    this.isPlaying = false
    this.stopMetronome()
    this.updateState('stopped')
  }

  reset() {
    this.isPlaying = false
    this.stopMetronome()
    this.currentLevel = 2
    this.baseSequence = []
    this.userSequence = []
    this.updateState('ready')
  }

  private startMetronome() {
    if (this.metronomeInterval) {
      this.stopMetronome()
    }

    const beatDuration = 60000 / this.bpm
    this.metronomeInterval = window.setInterval(() => {
      if (!this.isPlaying) {
        this.stopMetronome()
        return
      }
      this.musicPlayer.playMetronomeClick()
    }, beatDuration)
  }

  private stopMetronome() {
    if (this.metronomeInterval) {
      clearInterval(this.metronomeInterval)
      this.metronomeInterval = null
    }
  }
}
