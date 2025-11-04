import type { DrumPattern } from './drumMachine'

export interface RhythmStyleDrumPattern {
  rhythmName: string
  drumPattern: DrumPattern
}

function createBeat(beats: number): number {
  return beats
}

export const drumPatternLibrary: RhythmStyleDrumPattern[] = [
  {
    rhythmName: 'Uniforme',
    drumPattern: {
      name: 'Rock Básico',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'kick', time: createBeat(1), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.6 },
        { voice: 'snare', time: createBeat(2), velocity: 1 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'kick', time: createBeat(3), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Colcheia e Semínima',
    drumPattern: {
      name: 'Pop Groove',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(0.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(1), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.6 },
        { voice: 'snare', time: createBeat(2), velocity: 1 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(2.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(3), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Semínima e Colcheia',
    drumPattern: {
      name: 'Funk Groove',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'kick', time: createBeat(1), velocity: 0.7 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(1.5), velocity: 0.5 },
        { voice: 'snare', time: createBeat(2), velocity: 1 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'kick', time: createBeat(3), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Síncope',
    drumPattern: {
      name: 'Sincopado',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(0.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(1.5), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(1.5), velocity: 0.6 },
        { voice: 'snare', time: createBeat(2), velocity: 1 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(2.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(3), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 },
        { voice: 'kick', time: createBeat(3.5), velocity: 0.7 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Valsa',
    drumPattern: {
      name: 'Valsa 3/4',
      duration: 3,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'ride', time: createBeat(0), velocity: 0.7 },
        { voice: 'ride', time: createBeat(1), velocity: 0.5 },
        { voice: 'snare', time: createBeat(1), velocity: 0.6 },
        { voice: 'ride', time: createBeat(2), velocity: 0.5 },
        { voice: 'snare', time: createBeat(2), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Swing',
    drumPattern: {
      name: 'Jazz Swing',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 0.8 },
        { voice: 'ride', time: createBeat(0), velocity: 0.7 },
        { voice: 'ride', time: createBeat(0.67), velocity: 0.5 },
        { voice: 'kick', time: createBeat(1), velocity: 0.7 },
        { voice: 'ride', time: createBeat(1.33), velocity: 0.6 },
        { voice: 'snare', time: createBeat(2), velocity: 0.7 },
        { voice: 'ride', time: createBeat(2), velocity: 0.7 },
        { voice: 'ride', time: createBeat(2.67), velocity: 0.5 },
        { voice: 'kick', time: createBeat(3), velocity: 0.7 },
        { voice: 'ride', time: createBeat(3.33), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Pontuado',
    drumPattern: {
      name: 'Pontuado',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(0.5), velocity: 0.5 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(1.5), velocity: 0.5 },
        { voice: 'snare', time: createBeat(2), velocity: 1 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(2.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(3), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Tercinas',
    drumPattern: {
      name: 'Shuffle Triplet',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(0.67), velocity: 0.5 },
        { voice: 'hihat', time: createBeat(1.33), velocity: 0.6 },
        { voice: 'kick', time: createBeat(1.67), velocity: 0.8 },
        { voice: 'snare', time: createBeat(2), velocity: 1 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(2.67), velocity: 0.5 },
        { voice: 'hihat', time: createBeat(3.33), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Bossa Nova',
    drumPattern: {
      name: 'Bossa Nova',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 0.8 },
        { voice: 'ride', time: createBeat(0), velocity: 0.6 },
        { voice: 'snare', time: createBeat(0.5), velocity: 0.4 },
        { voice: 'ride', time: createBeat(1), velocity: 0.5 },
        { voice: 'kick', time: createBeat(1.5), velocity: 0.7 },
        { voice: 'ride', time: createBeat(1.5), velocity: 0.6 },
        { voice: 'snare', time: createBeat(2), velocity: 0.5 },
        { voice: 'ride', time: createBeat(2), velocity: 0.6 },
        { voice: 'kick', time: createBeat(2.5), velocity: 0.6 },
        { voice: 'snare', time: createBeat(3), velocity: 0.4 },
        { voice: 'ride', time: createBeat(3), velocity: 0.5 },
        { voice: 'kick', time: createBeat(3.5), velocity: 0.7 },
        { voice: 'ride', time: createBeat(3.5), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Samba',
    drumPattern: {
      name: 'Samba',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.7 },
        { voice: 'snare', time: createBeat(0.5), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(0.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(1), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.7 },
        { voice: 'snare', time: createBeat(1.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(2), velocity: 1 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'snare', time: createBeat(2.5), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(2.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(3), velocity: 0.7 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 },
        { voice: 'snare', time: createBeat(3.5), velocity: 0.5 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Baião',
    drumPattern: {
      name: 'Baião',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'snare', time: createBeat(0.75), velocity: 0.5 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.7 },
        { voice: 'kick', time: createBeat(1.5), velocity: 0.8 },
        { voice: 'snare', time: createBeat(2), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.6 },
        { voice: 'kick', time: createBeat(3), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Forró',
    drumPattern: {
      name: 'Forró',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.7 },
        { voice: 'hihat', time: createBeat(0.5), velocity: 0.5 },
        { voice: 'snare', time: createBeat(1), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.6 },
        { voice: 'kick', time: createBeat(1.5), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(1.5), velocity: 0.5 },
        { voice: 'snare', time: createBeat(2), velocity: 0.7 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.7 },
        { voice: 'kick', time: createBeat(3), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Maracatu',
    drumPattern: {
      name: 'Maracatu',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'tom_low', time: createBeat(0), velocity: 0.8 },
        { voice: 'snare', time: createBeat(1), velocity: 0.6 },
        { voice: 'tom_mid', time: createBeat(1.5), velocity: 0.7 },
        { voice: 'kick', time: createBeat(2), velocity: 0.9 },
        { voice: 'snare', time: createBeat(2.5), velocity: 0.5 },
        { voice: 'tom_high', time: createBeat(3), velocity: 0.6 },
        { voice: 'kick', time: createBeat(3), velocity: 0.8 },
        { voice: 'snare', time: createBeat(3.5), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Funk',
    drumPattern: {
      name: 'Funk',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(0.5), velocity: 0.5 },
        { voice: 'kick', time: createBeat(0.75), velocity: 0.7 },
        { voice: 'snare', time: createBeat(1), velocity: 1 },
        { voice: 'hihat', time: createBeat(1), velocity: 0.6 },
        { voice: 'kick', time: createBeat(2), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(2), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(2.5), velocity: 0.5 },
        { voice: 'snare', time: createBeat(3), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.6 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Reggae',
    drumPattern: {
      name: 'Reggae',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(0.5), velocity: 0.6 },
        { voice: 'snare', time: createBeat(1), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(1.5), velocity: 0.6 },
        { voice: 'kick', time: createBeat(2), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(2.5), velocity: 0.6 },
        { voice: 'snare', time: createBeat(3), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(3.5), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: 'Latin Jazz',
    drumPattern: {
      name: 'Latin Jazz',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 0.8 },
        { voice: 'ride', time: createBeat(0), velocity: 0.7 },
        { voice: 'ride', time: createBeat(0.5), velocity: 0.5 },
        { voice: 'snare', time: createBeat(1), velocity: 0.6 },
        { voice: 'ride', time: createBeat(1), velocity: 0.6 },
        { voice: 'kick', time: createBeat(1.75), velocity: 0.7 },
        { voice: 'ride', time: createBeat(2.5), velocity: 0.6 },
        { voice: 'snare', time: createBeat(3), velocity: 0.7 },
        { voice: 'ride', time: createBeat(3), velocity: 0.7 },
        { voice: 'kick', time: createBeat(3.5), velocity: 0.7 }
      ]
    }
  },
  {
    rhythmName: 'Shuffle',
    drumPattern: {
      name: 'Blues Shuffle',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'ride', time: createBeat(0), velocity: 0.8 },
        { voice: 'ride', time: createBeat(0.67), velocity: 0.5 },
        { voice: 'ride', time: createBeat(1.33), velocity: 0.6 },
        { voice: 'snare', time: createBeat(2), velocity: 1 },
        { voice: 'ride', time: createBeat(2), velocity: 0.8 },
        { voice: 'ride', time: createBeat(2.67), velocity: 0.5 },
        { voice: 'kick', time: createBeat(3), velocity: 0.8 },
        { voice: 'ride', time: createBeat(3.33), velocity: 0.6 }
      ]
    }
  },
  {
    rhythmName: '6/8 Tradicional',
    drumPattern: {
      name: '6/8 Traditional',
      duration: 6,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'hihat', time: createBeat(0), velocity: 0.8 },
        { voice: 'hihat', time: createBeat(1.5), velocity: 0.5 },
        { voice: 'snare', time: createBeat(3), velocity: 0.9 },
        { voice: 'hihat', time: createBeat(3), velocity: 0.7 },
        { voice: 'kick', time: createBeat(4.5), velocity: 0.7 },
        { voice: 'hihat', time: createBeat(4.5), velocity: 0.5 }
      ]
    }
  },
  {
    rhythmName: 'Tango',
    drumPattern: {
      name: 'Tango',
      duration: 4,
      pattern: [
        { voice: 'kick', time: createBeat(0), velocity: 1 },
        { voice: 'snare', time: createBeat(0), velocity: 0.4 },
        { voice: 'snare', time: createBeat(1), velocity: 0.6 },
        { voice: 'kick', time: createBeat(1.5), velocity: 0.8 },
        { voice: 'snare', time: createBeat(2), velocity: 0.9 },
        { voice: 'kick', time: createBeat(3), velocity: 0.9 },
        { voice: 'snare', time: createBeat(3), velocity: 0.5 }
      ]
    }
  }
]

export function getDrumPatternForRhythm(rhythmName: string): DrumPattern | undefined {
  const found = drumPatternLibrary.find(p => p.rhythmName === rhythmName)
  return found?.drumPattern
}

export function createDrumPatternForBeats(bpm: number, pattern: DrumPattern): DrumPattern {
  const beatDuration = 60 / bpm

  return {
    name: pattern.name,
    duration: pattern.duration,
    pattern: pattern.pattern.map(hit => ({
      voice: hit.voice,
      time: hit.time * beatDuration,
      velocity: hit.velocity
    }))
  }
}
