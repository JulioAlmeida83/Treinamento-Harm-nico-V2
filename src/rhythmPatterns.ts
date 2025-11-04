export interface RhythmPattern {
  name: string
  pattern: number[]
  description: string
  timeSignature: string
}

export const rhythmPatterns: RhythmPattern[] = [
  {
    name: 'Uniforme',
    pattern: [1],
    description: 'Todas as notas com mesma duração',
    timeSignature: '4/4'
  },
  {
    name: 'Colcheia e Semínima',
    pattern: [0.5, 1],
    description: 'Alternância curta-longa',
    timeSignature: '4/4'
  },
  {
    name: 'Semínima e Colcheia',
    pattern: [1, 0.5],
    description: 'Alternância longa-curta',
    timeSignature: '4/4'
  },
  {
    name: 'Síncope',
    pattern: [0.5, 1, 0.5],
    description: 'Ritmo sincopado',
    timeSignature: '4/4'
  },
  {
    name: 'Valsa',
    pattern: [1.5, 0.75, 0.75],
    description: 'Padrão 3/4',
    timeSignature: '3/4'
  },
  {
    name: 'Swing',
    pattern: [1.33, 0.67],
    description: 'Ritmo de jazz',
    timeSignature: '4/4'
  },
  {
    name: 'Pontuado',
    pattern: [1.5, 0.5],
    description: 'Nota pontuada',
    timeSignature: '4/4'
  },
  {
    name: 'Tercinas',
    pattern: [0.67, 0.67, 0.67],
    description: 'Divisão em três',
    timeSignature: '4/4'
  },
  {
    name: 'Bossa Nova',
    pattern: [1, 0.5, 0.5, 1],
    description: 'Padrão brasileiro',
    timeSignature: '4/4'
  },
  {
    name: 'Samba',
    pattern: [0.5, 0.5, 1, 0.5, 0.5],
    description: 'Padrão de samba',
    timeSignature: '4/4'
  },
  {
    name: 'Baião',
    pattern: [0.75, 0.25, 0.5, 0.5, 1],
    description: 'Ritmo nordestino brasileiro',
    timeSignature: '4/4'
  },
  {
    name: 'Forró',
    pattern: [0.5, 0.5, 0.5, 0.5, 1, 1],
    description: 'Dança nordestina animada',
    timeSignature: '4/4'
  },
  {
    name: 'Maracatu',
    pattern: [1, 0.5, 0.5, 0.5, 0.5, 1],
    description: 'Ritmo afro-brasileiro',
    timeSignature: '4/4'
  },
  {
    name: 'Funk',
    pattern: [0.5, 0.25, 0.25, 1, 0.5, 0.5],
    description: 'Groove sincopado',
    timeSignature: '4/4'
  },
  {
    name: 'Reggae',
    pattern: [1, 1, 0.5, 0.5, 1],
    description: 'Ritmo jamaicano relaxado',
    timeSignature: '4/4'
  },
  {
    name: 'Latin Jazz',
    pattern: [0.5, 0.5, 0.75, 0.75, 0.5, 1],
    description: 'Fusão latina',
    timeSignature: '4/4'
  },
  {
    name: 'Shuffle',
    pattern: [1.33, 0.67, 1.33, 0.67],
    description: 'Blues shuffle',
    timeSignature: '4/4'
  },
  {
    name: '6/8 Tradicional',
    pattern: [1.5, 1.5, 1.5, 1.5],
    description: 'Compasso composto',
    timeSignature: '6/8'
  },
  {
    name: 'Tango',
    pattern: [1, 0.5, 0.5, 1, 1],
    description: 'Ritmo argentino apaixonado',
    timeSignature: '4/4'
  }
]

export function applyRhythmPattern(baseTime: number, pattern: number[], noteIndex: number): number {
  const patternIndex = noteIndex % pattern.length
  return baseTime * pattern[patternIndex]
}
