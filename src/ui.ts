import { MusicScalePlayer, removeOctave } from './musicPlayer'
import type { ProgressionType, PlayMode, TranspositionType } from './musicPlayer'
import { renderKeySignature } from './keySignatures'
import { chordProgressions, getChordForDegree, buildChordTriad, getChordQuality, parseChordDegree, buildExtendedChord, type ChordProgression } from './chordProgressions'
import { rhythmPatterns } from './rhythmPatterns'
import { FollowMeGame } from './followMe'
import type { GameState } from './followMe'
import { getDrumPatternForRhythm, createDrumPatternForBeats } from './drumPatterns'
import { getAllProgressions, saveProgression, deleteProgression, type ChordProgression as SavedProgression } from './supabaseClient'
import { ChromaticTuner, type TunerState } from './tuner'

function formatNoteDisplay(note: string): string {
  if (note.includes('5')) {
    const noteWithoutOctave = note.replace('5', '')
    return `<span style="text-decoration: underline;">${noteWithoutOctave}</span>`
  }
  if (note.includes('4')) {
    const noteWithoutOctave = note.replace('4', '')
    return noteWithoutOctave
  }
  return note
}

function formatDegree(degree: string, quality: string): string {
  const degreeUpper = degree.toUpperCase()

  if (quality === 'º') {
    return `${degree}º`
  }

  if (quality === 'm') {
    return degree.toLowerCase()
  }

  return degreeUpper
}

export function setupUI(musicPlayer: MusicScalePlayer) {
  const app = document.querySelector<HTMLDivElement>('#app')!

  app.innerHTML = `
    <div class="container">
      <h1>Treinamento de Escalas Musicais</h1>

      <div class="tuner-section">
        <h2>Afinador Cromático</h2>
        <div class="tuner-container">
          <div class="tuner-main">
            <div class="tuner-display-compact">
              <div class="tuner-note-info">
                <div class="tuner-note" id="tuner-note">-</div>
                <div class="tuner-octave" id="tuner-octave"></div>
              </div>
              <div class="tuner-data">
                <div class="tuner-cents" id="tuner-cents">0¢</div>
                <div class="tuner-frequency" id="tuner-frequency">---Hz</div>
              </div>
            </div>
            <div class="tuner-meter-compact">
              <div class="tuner-meter-bar">
                <div class="tuner-needle" id="tuner-needle"></div>
              </div>
            </div>
          </div>
          <div class="tuner-controls-compact">
            <div class="tuner-buttons">
              <button id="tuner-toggle-btn" class="btn btn-primary btn-compact">🎤 Afinador</button>
              <button id="tuner-tone-btn" class="btn btn-secondary btn-compact">♪ 440Hz</button>
            </div>
            <div class="tuner-reference">
              <label for="tuner-reference-slider">A4: <span id="tuner-reference-value">440</span>Hz</label>
              <input type="range" id="tuner-reference-slider" min="430" max="450" value="440" step="1">
            </div>
          </div>
        </div>
      </div>

      <div class="display">
        <div id="key-signature-display"></div>

        <div class="current-note">
          <div class="note-display">
            <div class="note-label">Som Real</div>
            <div class="note-name" id="note-name">-</div>
            <div class="note-pronunciation" id="note-pronunciation">Selecione uma configuração</div>
          </div>
          <div class="written-note-display" id="written-note-container" style="display: none;">
            <div class="note-label">Seu Instrumento</div>
            <div class="note-name written-note" id="written-note">-</div>
            <div class="note-pronunciation" id="written-note-pronunciation">-</div>
          </div>
        </div>
      </div>

      <div class="controls">
        <div class="control-group">
          <label for="scale-category">Categoria de Escala:</label>
          <select id="scale-category">
            <option value="major">Escalas Maiores</option>
            <option value="circle-of-fifths">Ciclo das Quintas (Maiores)</option>
            <option value="minor-natural">Menores Naturais</option>
            <option value="minor-harmonic">Menores Harmônicas</option>
            <option value="minor-melodic">Menores Melódicas</option>
            <option value="modes">Modos Gregos</option>
            <option value="pentatonic">Pentatônicas</option>
            <option value="blues">Blues</option>
          </select>
        </div>

        <div class="control-group">
          <label for="scale-select">Selecione a Escala:</label>
          <select id="scale-select">
          </select>
        </div>

        <div class="control-row">
          <div class="control-group">
            <label for="progression-select">Progressão:</label>
            <select id="progression-select">
              <option value="ascending">Ascendente</option>
              <option value="descending">Descendente</option>
              <option value="both">Ascendente e Descendente</option>
            </select>
          </div>

          <div class="control-group">
            <label for="mode-select">Modo:</label>
            <select id="mode-select">
              <option value="scale">Escala Completa</option>
              <option value="arpeggio">Arpejo</option>
              <option value="chords">Progressão de Acordes</option>
            </select>
          </div>
        </div>

        <div class="control-group" id="chord-progression-group" style="display: none;">
          <label for="chord-progression-select">Progressão de Acordes:</label>
          <select id="chord-progression-select">
          </select>
        </div>

        <div class="control-group" id="custom-progression-group" style="display: none;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <label style="margin: 0;">Progressão Customizada (graus da escala):</label>
            <div>
              <button id="add-chord-btn" class="btn-small" style="padding: 4px 12px; font-size: 0.9em; margin-right: 8px;">+ Adicionar</button>
              <button id="clear-chords-btn" class="btn-small" style="padding: 4px 12px; font-size: 0.9em;">Limpar</button>
            </div>
          </div>
          <div id="custom-chords-container" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 8px;">
          </div>
          <div style="margin-top: 8px; font-size: 0.85em; color: #666;">
            Use: I, ii, iii, IV, V, vi, vii° (maiúsculas=maior, minúsculas=menor). Extensões: 7, 7M, 9, m7b5, etc.<br>
            Exemplos: I7, ii7, V7M, vim7b5, IVmaj7, bVII7
          </div>
          <div style="margin-top: 12px; display: flex; gap: 8px; align-items: center;">
            <button id="save-progression-btn" class="btn-small" style="padding: 6px 16px;">💾 Salvar Progressão</button>
            <select id="saved-progressions-select" style="flex: 1; padding: 6px;">
              <option value="">Carregar Progressão Salva...</option>
            </select>
            <button id="delete-progression-btn" class="btn-small" style="padding: 6px 12px;">🗑️</button>
            <span id="progression-count" style="font-size: 0.85em; color: #666;">0/20</span>
          </div>
        </div>

        <div class="control-group">
          <label for="transposition-select">Transposição (Instrumento):</label>
          <select id="transposition-select">
            <option value="C">Afinação em C (Piano, Flauta, Violão)</option>
            <option value="Bb">Afinação em Bb (Clarinete, Trompete, Sax Tenor)</option>
            <option value="Eb">Afinação em Eb (Sax Alto, Sax Barítono)</option>
          </select>
        </div>

        <div class="control-row">
          <div class="control-group">
            <label for="bpm-slider">BPM: <span id="bpm-value">120</span></label>
            <input type="range" id="bpm-slider" min="40" max="240" value="120" step="5">
          </div>

          <div class="control-group">
            <label for="volume-slider">Volume: <span id="volume-value">50%</span></label>
            <input type="range" id="volume-slider" min="0" max="100" value="50" step="5">
          </div>
        </div>

        <div class="control-row">
          <div class="control-group">
            <label>
              <input type="checkbox" id="metronome-enabled">
              <span>Habilitar Metrônomo</span>
            </label>
          </div>

          <div class="control-group">
            <label for="metronome-volume-slider">Volume Metrônomo: <span id="metronome-volume-value">30%</span></label>
            <input type="range" id="metronome-volume-slider" min="0" max="100" value="30" step="5">
          </div>
        </div>

        <div class="control-row">
          <div class="control-group">
            <label for="voice-speed-slider">Multiplicador da Voz: <span id="voice-speed-value">1.0x</span></label>
            <input type="range" id="voice-speed-slider" min="0.5" max="4.0" value="1.0" step="0.1">
          </div>

          <div class="control-group">
            <label for="instrument-select">Instrumento:</label>
            <select id="instrument-select">
              <optgroup label="Instrumentos Básicos (Web Audio)">
                <option value="sine">Piano Simples</option>
                <option value="triangle">Flauta Simples</option>
                <option value="square">Clarinete Simples</option>
                <option value="sawtooth">Violino Simples</option>
                <option value="organ">Órgão Simples</option>
                <option value="bell">Sino Simples</option>
              </optgroup>
              <optgroup label="Teclados (Tone.js)">
                <option value="tone-piano">Piano de Concerto</option>
                <option value="tone-electric-piano">Piano Elétrico (Rhodes)</option>
                <option value="tone-organ">Órgão Hammond</option>
              </optgroup>
              <optgroup label="Cordas (Tone.js)">
                <option value="tone-guitar">Guitarra Elétrica</option>
                <option value="tone-bass">Baixo Elétrico</option>
                <option value="tone-strings">Strings Sinfônicas</option>
                <option value="tone-pluck">Pizzicato</option>
              </optgroup>
              <optgroup label="Metais (Tone.js)">
                <option value="tone-brass">Metais (Brass)</option>
              </optgroup>
              <optgroup label="Percussão Melódica (Tone.js)">
                <option value="tone-marimba">Marimba</option>
                <option value="tone-bells">Sinos Tubulares</option>
              </optgroup>
              <optgroup label="Sintetizadores (Tone.js)">
                <option value="tone-pad">Pad Atmosférico</option>
                <option value="tone-lead">Synth Lead</option>
              </optgroup>
            </select>
          </div>
        </div>

        <div class="effects-panel" id="effects-panel" style="display: none;">
          <h3 style="margin: 0 0 12px 0; font-size: 1.1em;">Efeitos de Áudio</h3>
          <div class="control-row">
            <div class="control-group">
              <label>
                <input type="checkbox" id="effect-reverb">
                <span>Reverb (Sala)</span>
              </label>
            </div>
            <div class="control-group">
              <label>
                <input type="checkbox" id="effect-delay">
                <span>Delay (Eco)</span>
              </label>
            </div>
          </div>
          <div class="control-row">
            <div class="control-group">
              <label>
                <input type="checkbox" id="effect-chorus">
                <span>Chorus (Espessura)</span>
              </label>
            </div>
            <div class="control-group">
              <label>
                <input type="checkbox" id="effect-phaser">
                <span>Phaser (Movimento)</span>
              </label>
            </div>
          </div>
          <div class="control-row">
            <div class="control-group">
              <label>
                <input type="checkbox" id="effect-distortion">
                <span>Distortion (Guitarra)</span>
              </label>
            </div>
          </div>
        </div>

        <div class="control-row">
          <div class="control-group">
            <label>
              <input type="checkbox" id="sustain-enabled">
              Sustain
            </label>
          </div>

          <div class="control-group">
            <label>
              <input type="checkbox" id="reverb-enabled">
              Reverb
            </label>
          </div>
        </div>

        <div class="control-row">
          <div class="control-group">
            <label for="rhythm-select">Padrão Rítmico:</label>
            <select id="rhythm-select">
            </select>
          </div>

          <div class="control-group" id="measures-per-chord-group" style="display: none;">
            <label for="measures-per-chord-slider">Compassos por Acorde: <span id="measures-per-chord-value">1</span></label>
            <input type="range" id="measures-per-chord-slider" min="1" max="8" value="1" step="1">
          </div>
        </div>

        <div class="rhythm-section-panel" style="background: #f8f9fa; padding: 16px; border-radius: 8px; margin-top: 16px;">
          <h3 style="margin: 0 0 12px 0; font-size: 1.1em;">Seção Rítmica</h3>

          <div class="control-group">
            <label>
              <input type="checkbox" id="drums-enabled">
              <span>Habilitar Bateria</span>
            </label>
          </div>

          <div class="control-group" id="drum-volume-group" style="display: none;">
            <label for="drum-volume-slider">Volume da Bateria: <span id="drum-volume-value">50%</span></label>
            <input type="range" id="drum-volume-slider" min="0" max="100" value="50" step="5">
          </div>

          <div class="accompaniment-controls" style="margin-top: 12px;">
            <h4 style="margin: 0 0 8px 0; font-size: 1em;">Acompanhamento</h4>

            <div class="control-row">
              <div class="control-group">
                <label>
                  <input type="checkbox" id="accomp-bass">
                  <span>Baixo Acústico</span>
                </label>
              </div>
              <div class="control-group">
                <label>
                  <input type="checkbox" id="accomp-piano">
                  <span>Piano Acústico</span>
                </label>
              </div>
            </div>

            <div class="control-row">
              <div class="control-group">
                <label>
                  <input type="checkbox" id="accomp-rhodes">
                  <span>Piano Rhodes</span>
                </label>
              </div>
              <div class="control-group">
                <label>
                  <input type="checkbox" id="accomp-guitar">
                  <span>Guitarra Acústica</span>
                </label>
              </div>
            </div>

            <div class="accompaniment-volumes" id="accompaniment-volumes" style="display: none; margin-top: 12px;">
              <div class="control-group" id="bass-volume-group" style="display: none;">
                <label for="bass-volume-slider">Volume Baixo: <span id="bass-volume-value">50%</span></label>
                <input type="range" id="bass-volume-slider" min="0" max="100" value="50" step="5">
              </div>
              <div class="control-group" id="piano-volume-group" style="display: none;">
                <label for="piano-volume-slider">Volume Piano: <span id="piano-volume-value">50%</span></label>
                <input type="range" id="piano-volume-slider" min="0" max="100" value="50" step="5">
              </div>
              <div class="control-group" id="rhodes-volume-group" style="display: none;">
                <label for="rhodes-volume-slider">Volume Rhodes: <span id="rhodes-volume-value">50%</span></label>
                <input type="range" id="rhodes-volume-slider" min="0" max="100" value="50" step="5">
              </div>
              <div class="control-group" id="guitar-volume-group" style="display: none;">
                <label for="guitar-volume-slider">Volume Guitarra: <span id="guitar-volume-value">50%</span></label>
                <input type="range" id="guitar-volume-slider" min="0" max="100" value="50" step="5">
              </div>
            </div>
          </div>
        </div>

        <div class="control-group">
          <label>
            <input type="checkbox" id="loop-mode">
            <span>Repetir em Loop</span>
          </label>
        </div>

        <div class="button-group">
          <button id="play-btn" class="btn btn-primary">
            <span class="icon">▶</span> Tocar
          </button>
          <button id="play-with-voice-btn" class="btn btn-secondary">
            <span class="icon">🔊</span> Tocar com Pronúncia
          </button>
          <button id="stop-btn" class="btn btn-stop" style="display: none;">
            <span class="icon">⏹</span> Parar
          </button>
        </div>
      </div>

      <div class="follow-me-section">
        <h2>Siga-me - Treinamento Auditivo</h2>
        <p class="follow-me-description">Ouça a sequência de notas e repita tocando as mesmas notas na ordem correta. Comece com 2 notas e progrida até 5 notas!</p>

        <div class="follow-me-controls">
          <div class="mode-selector">
            <label>
              <input type="radio" name="game-mode" value="click" checked>
              <span>Modo Clique</span>
            </label>
            <label>
              <input type="radio" name="game-mode" value="instrument">
              <span>Modo Instrumento</span>
            </label>
          </div>

          <div id="instrument-settings" style="display: none;">
            <div class="control-row">
              <div class="control-group">
                <label for="game-bpm-slider">BPM: <span id="game-bpm-value">120</span></label>
                <input type="range" id="game-bpm-slider" min="40" max="200" value="120" step="1">
              </div>
              <div class="control-group">
                <label for="game-rhythm-select">Ritmo:</label>
                <select id="game-rhythm-select">
                </select>
              </div>
            </div>
            <div class="control-group">
              <label>
                <input type="checkbox" id="game-metronome-enabled">
                <span>Metrônomo Ativado</span>
              </label>
            </div>
          </div>

          <div class="follow-me-status">
            <div class="status-indicator" id="follow-me-status">Pronto para começar</div>
            <div class="level-indicator">Nível: <span id="follow-me-level">2</span> notas</div>
          </div>

          <div class="button-group">
            <button id="follow-me-start-btn" class="btn btn-primary">
              <span class="icon">🎮</span> Iniciar Jogo
            </button>
            <button id="follow-me-repeat-btn" class="btn btn-secondary" style="display: none;">
              <span class="icon">🔁</span> Repetir Sequência
            </button>
            <button id="follow-me-stop-btn" class="btn btn-stop" style="display: none;">
              <span class="icon">⏹</span> Parar
            </button>
            <button id="follow-me-reset-btn" class="btn btn-secondary" style="display: none;">
              <span class="icon">↺</span> Reiniciar
            </button>
          </div>

          <div class="follow-me-keyboard" id="follow-me-keyboard" style="display: none;">
          </div>
        </div>
      </div>

      <div class="info">
        <h3>Tipos de Escalas:</h3>
        <ul>
          <li><strong>Maiores:</strong> Escalas tradicionais com sonoridade alegre</li>
          <li><strong>Menores Naturais:</strong> Escala menor pura, relativa da maior</li>
          <li><strong>Menores Harmônicas:</strong> Com 7ª maior, cria tensão característica</li>
          <li><strong>Menores Melódicas:</strong> Com 6ª e 7ª maiores na subida</li>
          <li><strong>Modos Gregos:</strong> Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian</li>
          <li><strong>Pentatônicas:</strong> 5 notas, muito usadas em rock e blues</li>
          <li><strong>Blues:</strong> Pentatônica menor + blue note (♭5)</li>
        </ul>
        <h3>Créditos:</h3>
        <p style="margin-top: 0.5rem; color: #4a5568;"><strong>Concebido e criado por:</strong> Julio Rogerio Almeida de Souza</p>
      </div>
    </div>
  `

  const scaleCategorySelect = document.querySelector<HTMLSelectElement>('#scale-category')!
  const scaleSelect = document.querySelector<HTMLSelectElement>('#scale-select')!
  const progressionSelect = document.querySelector<HTMLSelectElement>('#progression-select')!
  const modeSelect = document.querySelector<HTMLSelectElement>('#mode-select')!
  const chordProgressionGroup = document.querySelector<HTMLDivElement>('#chord-progression-group')!
  const chordProgressionSelect = document.querySelector<HTMLSelectElement>('#chord-progression-select')!
  const customProgressionGroup = document.querySelector<HTMLDivElement>('#custom-progression-group')!
  const customChordsContainer = document.querySelector<HTMLDivElement>('#custom-chords-container')!
  const addChordBtn = document.querySelector<HTMLButtonElement>('#add-chord-btn')!
  const clearChordsBtn = document.querySelector<HTMLButtonElement>('#clear-chords-btn')!
  const saveProgressionBtn = document.querySelector<HTMLButtonElement>('#save-progression-btn')!
  const savedProgressionsSelect = document.querySelector<HTMLSelectElement>('#saved-progressions-select')!
  const deleteProgressionBtn = document.querySelector<HTMLButtonElement>('#delete-progression-btn')!
  const progressionCount = document.querySelector<HTMLSpanElement>('#progression-count')!

  let customChordFields: HTMLDivElement[] = []
  let savedProgressions: SavedProgression[] = []

  const transpositionSelect = document.querySelector<HTMLSelectElement>('#transposition-select')!
  const bpmSlider = document.querySelector<HTMLInputElement>('#bpm-slider')!
  const bpmValue = document.querySelector<HTMLSpanElement>('#bpm-value')!
  const volumeSlider = document.querySelector<HTMLInputElement>('#volume-slider')!
  const volumeValue = document.querySelector<HTMLSpanElement>('#volume-value')!
  const voiceSpeedSlider = document.querySelector<HTMLInputElement>('#voice-speed-slider')!
  const voiceSpeedValue = document.querySelector<HTMLSpanElement>('#voice-speed-value')!
  const instrumentSelect = document.querySelector<HTMLSelectElement>('#instrument-select')!
  const rhythmSelect = document.querySelector<HTMLSelectElement>('#rhythm-select')!
  const measuresPerChordGroup = document.querySelector<HTMLDivElement>('#measures-per-chord-group')!
  const measuresPerChordSlider = document.querySelector<HTMLInputElement>('#measures-per-chord-slider')!
  const measuresPerChordValue = document.querySelector<HTMLSpanElement>('#measures-per-chord-value')!
  const metronomeEnabled = document.querySelector<HTMLInputElement>('#metronome-enabled')!
  const metronomeVolumeSlider = document.querySelector<HTMLInputElement>('#metronome-volume-slider')!
  const metronomeVolumeValue = document.querySelector<HTMLSpanElement>('#metronome-volume-value')!
  const sustainEnabled = document.querySelector<HTMLInputElement>('#sustain-enabled')!
  const reverbEnabled = document.querySelector<HTMLInputElement>('#reverb-enabled')!
  const loopMode = document.querySelector<HTMLInputElement>('#loop-mode')!
  const playBtn = document.querySelector<HTMLButtonElement>('#play-btn')!
  const playWithVoiceBtn = document.querySelector<HTMLButtonElement>('#play-with-voice-btn')!
  const stopBtn = document.querySelector<HTMLButtonElement>('#stop-btn')!
  const noteName = document.querySelector<HTMLDivElement>('#note-name')!
  const notePronunciation = document.querySelector<HTMLDivElement>('#note-pronunciation')!
  const writtenNoteContainer = document.querySelector<HTMLDivElement>('#written-note-container')!
  const writtenNote = document.querySelector<HTMLDivElement>('#written-note')!
  const writtenNotePronunciation = document.querySelector<HTMLDivElement>('#written-note-pronunciation')!
  const keySignatureDisplay = document.querySelector<HTMLDivElement>('#key-signature-display')!

  let isPlaying = false
  let shouldStopLoop = false
  let lastPlayMode: 'play' | 'playWithVoice' | null = null

  const circleOfFifthsOrder = [
    'C Major', 'G Major', 'D Major', 'A Major', 'E Major', 'B Major',
    'Gb Major', 'Db Major', 'Ab Major', 'Eb Major', 'Bb Major', 'F Major'
  ]

  const scaleCategories: Record<string, string[]> = {
    'major': musicPlayer.getScales().filter(s => s.includes('Major') && !s.includes('Ionian') && !s.includes('Pentatonic')),
    'circle-of-fifths': circleOfFifthsOrder,
    'minor-natural': musicPlayer.getScales().filter(s => s.includes('Minor (Natural)')),
    'minor-harmonic': musicPlayer.getScales().filter(s => s.includes('Minor Harmonic')),
    'minor-melodic': musicPlayer.getScales().filter(s => s.includes('Minor Melodic')),
    'modes': musicPlayer.getScales().filter(s => s.includes('Ionian') || s.includes('Dorian') || s.includes('Phrygian') || s.includes('Lydian') || s.includes('Mixolydian') || s.includes('Aeolian') || s.includes('Locrian')),
    'pentatonic': musicPlayer.getScales().filter(s => s.includes('Pentatonic')),
    'blues': musicPlayer.getScales().filter(s => s.includes('Blues'))
  }

  function updateScaleOptions(category: string) {
    const scales = scaleCategories[category] || []
    scaleSelect.innerHTML = scales.map(scale =>
      `<option value="${scale}">${scale}</option>`
    ).join('')
    updateKeySignatureDisplay()
  }

  function updateKeySignatureDisplay() {
    const selectedScale = scaleSelect.value
    const transposition = transpositionSelect.value as TranspositionType
    const transposedScaleName = musicPlayer.getTransposedScaleName(selectedScale, transposition)
    keySignatureDisplay.innerHTML = renderKeySignature(transposedScaleName, transposition, selectedScale)
  }

  function createChordField(value: string = ''): HTMLDivElement {
    const fieldWrapper = document.createElement('div')
    fieldWrapper.style.position = 'relative'

    const select = document.createElement('select')
    select.style.padding = '8px 28px 8px 8px'
    select.style.textAlign = 'center'
    select.style.width = '100%'
    select.className = 'chord-input'

    const chordOptions = [
      { value: '', label: '(selecione)' },
      { value: 'I', label: 'I - Maior' },
      { value: 'ii', label: 'ii - Menor' },
      { value: 'iii', label: 'iii - Menor' },
      { value: 'IV', label: 'IV - Maior' },
      { value: 'V', label: 'V - Maior' },
      { value: 'vi', label: 'vi - Menor' },
      { value: 'vii', label: 'vii° - Diminuto' },
      { value: 'bVII', label: 'bVII - Maior' },
      { value: 'I7', label: 'I7' },
      { value: 'I7M', label: 'I7M' },
      { value: 'Imaj7', label: 'Imaj7' },
      { value: 'ii7', label: 'ii7' },
      { value: 'iii7', label: 'iii7' },
      { value: 'IV7', label: 'IV7' },
      { value: 'IV7M', label: 'IV7M' },
      { value: 'IVmaj7', label: 'IVmaj7' },
      { value: 'V7', label: 'V7' },
      { value: 'V7M', label: 'V7M' },
      { value: 'vi7', label: 'vi7' },
      { value: 'vim7', label: 'vim7' },
      { value: 'viim7b5', label: 'viim7b5' },
      { value: 'bVII7', label: 'bVII7' },
      { value: 'I9', label: 'I9' },
      { value: 'V9', label: 'V9' },
      { value: 'ii9', label: 'ii9' },
      { value: 'Isus4', label: 'Isus4' },
      { value: 'Vsus4', label: 'Vsus4' },
      { value: 'I6', label: 'I6' },
      { value: 'IV6', label: 'IV6' },
      { value: 'vi6', label: 'vi6' }
    ]

    chordOptions.forEach(option => {
      const opt = document.createElement('option')
      opt.value = option.value
      opt.textContent = option.label
      if (value === option.value) {
        opt.selected = true
      }
      select.appendChild(opt)
    })

    const removeBtn = document.createElement('button')
    removeBtn.textContent = '×'
    removeBtn.style.position = 'absolute'
    removeBtn.style.right = '4px'
    removeBtn.style.top = '50%'
    removeBtn.style.transform = 'translateY(-50%)'
    removeBtn.style.border = 'none'
    removeBtn.style.background = 'transparent'
    removeBtn.style.cursor = 'pointer'
    removeBtn.style.fontSize = '1.2em'
    removeBtn.style.color = '#999'
    removeBtn.style.padding = '0 4px'
    removeBtn.title = 'Remover acorde'

    removeBtn.addEventListener('click', () => {
      removeChordField(fieldWrapper)
    })

    fieldWrapper.appendChild(select)
    fieldWrapper.appendChild(removeBtn)

    return fieldWrapper
  }

  function addChordField(value: string = '') {
    if (customChordFields.length >= 16) {
      alert('Máximo de 16 acordes atingido!')
      return
    }

    const field = createChordField(value)
    customChordFields.push(field)
    customChordsContainer.appendChild(field)
  }

  function removeChordField(field: HTMLDivElement) {
    const index = customChordFields.indexOf(field)
    if (index > -1) {
      customChordFields.splice(index, 1)
      field.remove()
    }
  }

  function clearAllChordFields() {
    customChordFields.forEach(field => field.remove())
    customChordFields = []
  }

  function getCustomChords(): string[] {
    return customChordFields
      .map(field => field.querySelector('select')!.value.trim())
      .filter(val => val.length > 0)
  }

  function setCustomChords(chords: string[]) {
    clearAllChordFields()
    chords.forEach(chord => addChordField(chord))
  }

  async function loadSavedProgressions() {
    savedProgressions = await getAllProgressions()

    savedProgressionsSelect.innerHTML = '<option value="">Carregar Progressão Salva...</option>'
    savedProgressions.forEach(prog => {
      const option = document.createElement('option')
      option.value = prog.id || ''
      option.textContent = prog.name
      savedProgressionsSelect.appendChild(option)
    })

    progressionCount.textContent = `${savedProgressions.length}/20`
  }

  for (let i = 0; i < 4; i++) {
    addChordField()
  }

  addChordBtn.addEventListener('click', () => addChordField())

  clearChordsBtn.addEventListener('click', () => {
    if (confirm('Limpar todos os acordes?')) {
      clearAllChordFields()
      for (let i = 0; i < 4; i++) {
        addChordField()
      }
    }
  })

  saveProgressionBtn.addEventListener('click', async () => {
    const chords = getCustomChords()
    if (chords.length === 0) {
      alert('Adicione pelo menos um acorde antes de salvar!')
      return
    }

    const name = prompt('Nome da progressão:')
    if (!name || !name.trim()) return

    const result = await saveProgression(name.trim(), chords)
    if (result) {
      alert('Progressão salva com sucesso!')
      await loadSavedProgressions()
    } else {
      alert('Erro ao salvar progressão')
    }
  })

  savedProgressionsSelect.addEventListener('change', () => {
    const selectedId = savedProgressionsSelect.value
    if (!selectedId) return

    const progression = savedProgressions.find(p => p.id === selectedId)
    if (progression) {
      setCustomChords(progression.chords)
      chordProgressionSelect.value = 'custom'
    }
  })

  deleteProgressionBtn.addEventListener('click', async () => {
    const selectedId = savedProgressionsSelect.value
    if (!selectedId) {
      alert('Selecione uma progressão para deletar')
      return
    }

    const progression = savedProgressions.find(p => p.id === selectedId)
    if (!progression) return

    if (!confirm(`Deletar progressão "${progression.name}"?`)) return

    const success = await deleteProgression(selectedId)
    if (success) {
      alert('Progressão deletada com sucesso!')
      await loadSavedProgressions()
      savedProgressionsSelect.value = ''
    } else {
      alert('Erro ao deletar progressão')
    }
  })

  loadSavedProgressions()

  updateScaleOptions('major')

  chordProgressionSelect.innerHTML =
    `<option value="custom">Customizada</option>` +
    chordProgressions.map(prog =>
      `<option value="${prog.name}">${prog.name}</option>`
    ).join('')

  rhythmSelect.innerHTML = rhythmPatterns.map(rhythm =>
    `<option value="${rhythm.name}">${rhythm.name} - ${rhythm.description}</option>`
  ).join('')

  rhythmSelect.addEventListener('change', () => {
    if (!loopMode.checked) {
      restartPlayback()
    }
  })

  progressionSelect.addEventListener('change', () => {
    if (!loopMode.checked) {
      restartPlayback()
    }
  })

  modeSelect.addEventListener('change', () => {
    if (modeSelect.value === 'chords') {
      chordProgressionGroup.style.display = 'block'
      measuresPerChordGroup.style.display = 'block'
      progressionSelect.disabled = true
      if (chordProgressionSelect.value === 'custom') {
        customProgressionGroup.style.display = 'block'
      }
    } else {
      chordProgressionGroup.style.display = 'none'
      customProgressionGroup.style.display = 'none'
      measuresPerChordGroup.style.display = 'none'
      progressionSelect.disabled = false
    }
    if (!loopMode.checked) {
      restartPlayback()
    }
  })

  chordProgressionSelect.addEventListener('change', () => {
    if (chordProgressionSelect.value === 'custom') {
      customProgressionGroup.style.display = 'block'
    } else {
      customProgressionGroup.style.display = 'none'
    }
    if (!loopMode.checked) {
      restartPlayback()
    }
  })

  function restartPlayback() {
    if (isPlaying && lastPlayMode) {
      shouldStopLoop = true
      musicPlayer.stopAll()
      setTimeout(() => {
        shouldStopLoop = false
        if (lastPlayMode === 'play') {
          playBtn.click()
        } else if (lastPlayMode === 'playWithVoice') {
          playWithVoiceBtn.click()
        }
      }, 200)
    }
  }

  scaleCategorySelect.addEventListener('change', () => {
    updateScaleOptions(scaleCategorySelect.value)
    if (!loopMode.checked) {
      restartPlayback()
    }
  })

  scaleSelect.addEventListener('change', () => {
    updateKeySignatureDisplay()
    if (!loopMode.checked) {
      restartPlayback()
    }
  })

  bpmSlider.addEventListener('input', () => {
    bpmValue.textContent = bpmSlider.value
  })

  volumeSlider.addEventListener('input', () => {
    const volume = parseInt(volumeSlider.value)
    volumeValue.textContent = `${volume}%`
    musicPlayer.setVolume(volume / 100)
  })

  metronomeVolumeSlider.addEventListener('input', () => {
    const volume = parseInt(metronomeVolumeSlider.value)
    metronomeVolumeValue.textContent = `${volume}%`
    musicPlayer.setMetronomeVolume(volume / 100)
  })

  voiceSpeedSlider.addEventListener('input', () => {
    voiceSpeedValue.textContent = `${voiceSpeedSlider.value}x`
  })

  measuresPerChordSlider.addEventListener('input', () => {
    measuresPerChordValue.textContent = measuresPerChordSlider.value
  })

  const effectsPanel = document.querySelector<HTMLDivElement>('#effects-panel')!
  const effectReverb = document.querySelector<HTMLInputElement>('#effect-reverb')!
  const effectDelay = document.querySelector<HTMLInputElement>('#effect-delay')!
  const effectChorus = document.querySelector<HTMLInputElement>('#effect-chorus')!
  const effectPhaser = document.querySelector<HTMLInputElement>('#effect-phaser')!
  const effectDistortion = document.querySelector<HTMLInputElement>('#effect-distortion')!

  instrumentSelect.addEventListener('change', () => {
    musicPlayer.setInstrument(instrumentSelect.value)

    if (instrumentSelect.value.startsWith('tone-')) {
      effectsPanel.style.display = 'block'
    } else {
      effectsPanel.style.display = 'none'
      effectReverb.checked = false
      effectDelay.checked = false
      effectChorus.checked = false
      effectPhaser.checked = false
      effectDistortion.checked = false
      musicPlayer.setEffect('reverb', false)
      musicPlayer.setEffect('delay', false)
      musicPlayer.setEffect('chorus', false)
      musicPlayer.setEffect('phaser', false)
      musicPlayer.setEffect('distortion', false)
    }
  })

  effectReverb.addEventListener('change', () => {
    musicPlayer.setEffect('reverb', effectReverb.checked)
  })

  effectDelay.addEventListener('change', () => {
    musicPlayer.setEffect('delay', effectDelay.checked)
  })

  effectChorus.addEventListener('change', () => {
    musicPlayer.setEffect('chorus', effectChorus.checked)
  })

  effectPhaser.addEventListener('change', () => {
    musicPlayer.setEffect('phaser', effectPhaser.checked)
  })

  effectDistortion.addEventListener('change', () => {
    musicPlayer.setEffect('distortion', effectDistortion.checked)
  })

  sustainEnabled.addEventListener('change', () => {
    musicPlayer.setSustain(sustainEnabled.checked)
  })

  reverbEnabled.addEventListener('change', () => {
    musicPlayer.setReverb(reverbEnabled.checked)
  })

  transpositionSelect.addEventListener('change', () => {
    const transposition = transpositionSelect.value as TranspositionType
    if (transposition !== 'C') {
      writtenNoteContainer.style.display = 'block'
    } else {
      writtenNoteContainer.style.display = 'none'
    }
    updateKeySignatureDisplay()
  })

  const drumsEnabled = document.querySelector<HTMLInputElement>('#drums-enabled')!
  const drumVolumeGroup = document.querySelector<HTMLDivElement>('#drum-volume-group')!
  const drumVolumeSlider = document.querySelector<HTMLInputElement>('#drum-volume-slider')!
  const drumVolumeValue = document.querySelector<HTMLSpanElement>('#drum-volume-value')!

  const accompBass = document.querySelector<HTMLInputElement>('#accomp-bass')!
  const accompPiano = document.querySelector<HTMLInputElement>('#accomp-piano')!
  const accompRhodes = document.querySelector<HTMLInputElement>('#accomp-rhodes')!
  const accompGuitar = document.querySelector<HTMLInputElement>('#accomp-guitar')!

  const accompanimentVolumes = document.querySelector<HTMLDivElement>('#accompaniment-volumes')!
  const bassVolumeGroup = document.querySelector<HTMLDivElement>('#bass-volume-group')!
  const pianoVolumeGroup = document.querySelector<HTMLDivElement>('#piano-volume-group')!
  const rhodesVolumeGroup = document.querySelector<HTMLDivElement>('#rhodes-volume-group')!
  const guitarVolumeGroup = document.querySelector<HTMLDivElement>('#guitar-volume-group')!

  const bassVolumeSlider = document.querySelector<HTMLInputElement>('#bass-volume-slider')!
  const pianoVolumeSlider = document.querySelector<HTMLInputElement>('#piano-volume-slider')!
  const rhodesVolumeSlider = document.querySelector<HTMLInputElement>('#rhodes-volume-slider')!
  const guitarVolumeSlider = document.querySelector<HTMLInputElement>('#guitar-volume-slider')!

  const bassVolumeValue = document.querySelector<HTMLSpanElement>('#bass-volume-value')!
  const pianoVolumeValue = document.querySelector<HTMLSpanElement>('#piano-volume-value')!
  const rhodesVolumeValue = document.querySelector<HTMLSpanElement>('#rhodes-volume-value')!
  const guitarVolumeValue = document.querySelector<HTMLSpanElement>('#guitar-volume-value')!

  drumsEnabled.addEventListener('change', () => {
    musicPlayer.setDrumsEnabled(drumsEnabled.checked)
    drumVolumeGroup.style.display = drumsEnabled.checked ? 'block' : 'none'
  })

  drumVolumeSlider.addEventListener('input', () => {
    const volume = parseInt(drumVolumeSlider.value)
    drumVolumeValue.textContent = `${volume}%`
    musicPlayer.setDrumVolume(volume / 100)
  })

  function updateAccompanimentVolumesDisplay() {
    const anyEnabled = accompBass.checked || accompPiano.checked || accompRhodes.checked || accompGuitar.checked
    accompanimentVolumes.style.display = anyEnabled ? 'block' : 'none'
    bassVolumeGroup.style.display = accompBass.checked ? 'block' : 'none'
    pianoVolumeGroup.style.display = accompPiano.checked ? 'block' : 'none'
    rhodesVolumeGroup.style.display = accompRhodes.checked ? 'block' : 'none'
    guitarVolumeGroup.style.display = accompGuitar.checked ? 'block' : 'none'
  }

  accompBass.addEventListener('change', () => {
    musicPlayer.setAccompanimentInstrument('bass', accompBass.checked)
    updateAccompanimentVolumesDisplay()
  })

  accompPiano.addEventListener('change', () => {
    musicPlayer.setAccompanimentInstrument('piano', accompPiano.checked)
    updateAccompanimentVolumesDisplay()
  })

  accompRhodes.addEventListener('change', () => {
    musicPlayer.setAccompanimentInstrument('rhodes', accompRhodes.checked)
    updateAccompanimentVolumesDisplay()
  })

  accompGuitar.addEventListener('change', () => {
    musicPlayer.setAccompanimentInstrument('guitar', accompGuitar.checked)
    updateAccompanimentVolumesDisplay()
  })

  bassVolumeSlider.addEventListener('input', () => {
    const volume = parseInt(bassVolumeSlider.value)
    bassVolumeValue.textContent = `${volume}%`
    musicPlayer.setAccompanimentVolume('bass', volume / 100)
  })

  pianoVolumeSlider.addEventListener('input', () => {
    const volume = parseInt(pianoVolumeSlider.value)
    pianoVolumeValue.textContent = `${volume}%`
    musicPlayer.setAccompanimentVolume('piano', volume / 100)
  })

  rhodesVolumeSlider.addEventListener('input', () => {
    const volume = parseInt(rhodesVolumeSlider.value)
    rhodesVolumeValue.textContent = `${volume}%`
    musicPlayer.setAccompanimentVolume('rhodes', volume / 100)
  })

  guitarVolumeSlider.addEventListener('input', () => {
    const volume = parseInt(guitarVolumeSlider.value)
    guitarVolumeValue.textContent = `${volume}%`
    musicPlayer.setAccompanimentVolume('guitar', volume / 100)
  })

  stopBtn.addEventListener('click', () => {
    shouldStopLoop = true
    musicPlayer.stopAll()

    noteName.innerHTML = '-'
    notePronunciation.textContent = 'Parado'

    const transposition = transpositionSelect.value
    if (transposition !== 'C') {
      writtenNote.innerHTML = '-'
      writtenNotePronunciation.textContent = 'Parado'
    }

    stopBtn.style.display = 'none'
    playBtn.disabled = false
    playWithVoiceBtn.disabled = false
    isPlaying = false
    lastPlayMode = null
  })

  playBtn.addEventListener('click', async () => {
    if (isPlaying) {
      shouldStopLoop = true
      musicPlayer.stopAll()
      await new Promise(resolve => setTimeout(resolve, 200))
    }

    isPlaying = true
    lastPlayMode = 'play'
    shouldStopLoop = false
    playBtn.disabled = true
    playWithVoiceBtn.disabled = true
    stopBtn.style.display = 'inline-flex'

    let isLooping = false
    let transposition: TranspositionType = 'C'

    do {
      if (shouldStopLoop) break

      isLooping = loopMode.checked
      const scale = scaleSelect.value
      const progression = progressionSelect.value as ProgressionType
      const mode = modeSelect.value as PlayMode
      transposition = transpositionSelect.value as TranspositionType
      const bpm = parseInt(bpmSlider.value)
      const selectedRhythm = rhythmPatterns.find(r => r.name === rhythmSelect.value)
      const useMetronome = metronomeEnabled.checked
      const metronomeVolume = parseInt(metronomeVolumeSlider.value) / 100
      musicPlayer.setMetronomeVolume(metronomeVolume)

      if (mode === 'chords') {
        let selectedProgression: ChordProgression | undefined

        if (chordProgressionSelect.value === 'custom') {
          const customChords = getCustomChords()

          if (customChords.length > 0) {
            selectedProgression = {
              name: 'Customizada',
              chords: customChords
            }
          }
        } else {
          selectedProgression = chordProgressions.find(p => p.name === chordProgressionSelect.value)
        }

        if (selectedProgression) {
          const measuresPerChord = parseInt(measuresPerChordSlider.value)
          await playChordProgression(selectedProgression, scale, bpm, transposition, false, undefined, selectedRhythm, useMetronome, measuresPerChord)
        }
      } else {
        await playScaleWithRhythm(scale, bpm, progression, mode, transposition, selectedRhythm, useMetronome, (note: string, pronunciation: string, written: string | undefined) => {
          noteName.innerHTML = formatNoteDisplay(note)
          notePronunciation.textContent = pronunciation
          noteName.classList.add('pulse')
          setTimeout(() => noteName.classList.remove('pulse'), 200)

          if (written) {
            writtenNote.innerHTML = formatNoteDisplay(written)
            writtenNotePronunciation.textContent = pronunciation
            writtenNote.classList.add('pulse')
            setTimeout(() => writtenNote.classList.remove('pulse'), 200)
          }
        })
      }

    } while (isLooping && !shouldStopLoop)

    noteName.innerHTML = '-'
    notePronunciation.textContent = 'Concluído!'
    if (transposition !== 'C') {
      writtenNote.innerHTML = '-'
      writtenNotePronunciation.textContent = 'Concluído!'
    }
    stopBtn.style.display = 'none'
    playBtn.disabled = false
    playWithVoiceBtn.disabled = false
    isPlaying = false
    if (!shouldStopLoop) {
      lastPlayMode = null
    }
  })

  playWithVoiceBtn.addEventListener('click', async () => {
    if (isPlaying) {
      shouldStopLoop = true
      musicPlayer.stopAll()
      await new Promise(resolve => setTimeout(resolve, 200))
    }

    isPlaying = true
    lastPlayMode = 'playWithVoice'
    shouldStopLoop = false
    playBtn.disabled = true
    playWithVoiceBtn.disabled = true

    let isLooping = false
    let transposition: TranspositionType = 'C'

    do {
      if (shouldStopLoop) break

      isLooping = loopMode.checked
      if (isLooping) {
        stopBtn.style.display = 'inline-flex'
      }

      const scale = scaleSelect.value
      const progression = progressionSelect.value as ProgressionType
      const mode = modeSelect.value as PlayMode
      transposition = transpositionSelect.value as TranspositionType
      const bpm = parseInt(bpmSlider.value)
      const voiceSpeed = parseFloat(voiceSpeedSlider.value)
      const selectedRhythm = rhythmPatterns.find(r => r.name === rhythmSelect.value)
      const useMetronome = metronomeEnabled.checked
      const metronomeVolume = parseInt(metronomeVolumeSlider.value) / 100
      const measuresPerChord = parseInt(measuresPerChordSlider.value)
      musicPlayer.setMetronomeVolume(metronomeVolume)

      if (mode === 'chords') {
        let selectedProgression: ChordProgression | undefined

        if (chordProgressionSelect.value === 'custom') {
          const customChords = getCustomChords()

          if (customChords.length > 0) {
            selectedProgression = {
              name: 'Customizada',
              chords: customChords
            }
          }
        } else {
          selectedProgression = chordProgressions.find(p => p.name === chordProgressionSelect.value)
        }

        if (selectedProgression) {
          await playChordProgression(selectedProgression, scale, bpm, transposition, true, voiceSpeed, selectedRhythm, useMetronome, measuresPerChord)
        }
      } else {
        await playScaleWithRhythm(scale, bpm, progression, mode, transposition, selectedRhythm, useMetronome, (note, pronunciation, written) => {
          noteName.innerHTML = formatNoteDisplay(note)
          notePronunciation.textContent = pronunciation
          noteName.classList.add('pulse')
          setTimeout(() => noteName.classList.remove('pulse'), 200)

          if (written) {
            writtenNote.innerHTML = formatNoteDisplay(written)
            writtenNotePronunciation.textContent = pronunciation
            writtenNote.classList.add('pulse')
            setTimeout(() => writtenNote.classList.remove('pulse'), 200)
          }

          musicPlayer.speak(pronunciation, voiceSpeed)
        })
      }

    } while (isLooping && !shouldStopLoop)

    noteName.innerHTML = '-'
    notePronunciation.textContent = 'Concluído!'
    if (transposition !== 'C') {
      writtenNote.innerHTML = '-'
      writtenNotePronunciation.textContent = 'Concluído!'
    }
    stopBtn.style.display = 'none'
    playBtn.disabled = false
    playWithVoiceBtn.disabled = false
    isPlaying = false
    if (!shouldStopLoop) {
      lastPlayMode = null
    }
  })

  async function playScaleWithRhythm(
    scaleName: string,
    bpm: number,
    progression: ProgressionType,
    mode: PlayMode,
    transposition: TranspositionType,
    rhythmPattern: typeof rhythmPatterns[0] | undefined,
    useMetronome: boolean,
    onNotePlay: (note: string, pronunciation: string, written: string | undefined) => void
  ) {
    const baseScale = musicPlayer.getScaleNotes(scaleName)
    if (!baseScale) return

    let notesToPlay = mode === 'arpeggio'
      ? [baseScale[0], baseScale[2], baseScale[4], baseScale[6], baseScale[7]]
      : baseScale

    if (progression === 'descending') {
      notesToPlay = [...notesToPlay].reverse()
    } else if (progression === 'both') {
      notesToPlay = [...notesToPlay, ...notesToPlay.slice(0, -1).reverse()]
    }

    const beatDuration = 60000 / bpm
    const beatsPerMeasure = rhythmPattern?.timeSignature?.split('/')[0] ? parseInt(rhythmPattern.timeSignature.split('/')[0]) : 4
    let beatCount = 0

    const drumMachine = musicPlayer.getDrumMachine()
    const accompaniment = musicPlayer.getAccompaniment()
    await musicPlayer.initializeRhythmSection()

    for (let i = 0; i < notesToPlay.length; i++) {
      if (shouldStopLoop) break

      const noteName = notesToPlay[i]
      const soundingNote = musicPlayer.getNote(noteName)
      if (!soundingNote) continue

      const writtenNoteName = transposition !== 'C' ? musicPlayer.transposeNote(noteName, transposition) : noteName
      const writtenNote = transposition !== 'C' ? musicPlayer.getNote(writtenNoteName) : null

      const noteDurationInBeats = rhythmPattern
        ? getRhythmDuration(rhythmPattern.pattern, i)
        : 1

      const duration = (beatDuration * noteDurationInBeats) / 1000

      if (beatCount % beatsPerMeasure === 0 && musicPlayer.isDrumsEnabled() && rhythmPattern) {
        const drumPattern = getDrumPatternForRhythm(rhythmPattern.name)
        if (drumPattern) {
          const timedPattern = createDrumPatternForBeats(bpm, drumPattern)
          timedPattern.pattern.forEach(hit => {
            setTimeout(() => {
              drumMachine.playVoice(hit.voice, hit.velocity)
            }, hit.time * 1000)
          })
        }
      }

      if (i === 0 || (beatCount % beatsPerMeasure === 0)) {
        const rootNote = removeOctave(noteName)
        if (accompaniment.isInstrumentEnabled('bass')) {
          accompaniment.playBassNote(rootNote, duration * beatsPerMeasure)
        }
      }

      if (useMetronome) {
        const isAccent = beatCount % beatsPerMeasure === 0
        musicPlayer.playMetronomeClick(isAccent)
      }

      await musicPlayer.playNote(soundingNote.frequency, duration, () => {
        if (transposition !== 'C') {
          if (writtenNote) {
            onNotePlay(soundingNote.name, writtenNote.pronunciation, writtenNote.name)
          } else {
            onNotePlay(soundingNote.name, soundingNote.pronunciation, writtenNoteName)
          }
        } else {
          onNotePlay(soundingNote.name, soundingNote.pronunciation, undefined)
        }
      })

      beatCount += noteDurationInBeats
    }
  }

  async function playChordProgression(
    progression: typeof chordProgressions[0],
    scaleName: string,
    bpm: number,
    transposition: TranspositionType,
    withVoice: boolean,
    voiceSpeed: number = 1.0,
    rhythmPattern: typeof rhythmPatterns[0] | undefined,
    useMetronome: boolean,
    measuresPerChord: number = 1
  ) {
    const scaleNotes = musicPlayer.getScaleNotes(scaleName)
    if (!scaleNotes) return

    const beatDuration = 60000 / bpm
    const beatsPerMeasure = rhythmPattern?.timeSignature?.split('/')[0] ? parseInt(rhythmPattern.timeSignature.split('/')[0]) : 4
    let beatCount = 0

    const drumMachine = musicPlayer.getDrumMachine()
    const accompaniment = musicPlayer.getAccompaniment()
    await musicPlayer.initializeRhythmSection()

    for (let i = 0; i < progression.chords.length; i++) {
      if (shouldStopLoop) break

      const degreeNotation = progression.chords[i]

      const parsed = parseChordDegree(degreeNotation)
      if (!parsed) continue

      const root = getChordForDegree(parsed.baseDegree, scaleNotes)

      let chordNotes: string[]
      if (parsed.extensions.length > 0) {
        chordNotes = buildExtendedChord(root, scaleNotes, parsed.quality, parsed.extensions)
      } else {
        chordNotes = buildChordTriad(root, scaleNotes)
      }

      const quality = parsed.quality || getChordQuality(chordNotes[0], chordNotes[1], chordNotes[2])

      let writtenRoot = root

      if (transposition !== 'C') {
        writtenRoot = musicPlayer.transposeNote(root, transposition)
      }

      const displayQuality = quality + parsed.extensions.join('')
      const formattedDegree = formatDegree(parsed.baseDegree, parsed.quality)
      const degreeWithExt = `${formattedDegree}${parsed.extensions.join('')}`
      const soundingChordName = `${formatNoteDisplay(root)}${displayQuality} (${degreeWithExt})`
      const soundingChordNotes = chordNotes.map(n => formatNoteDisplay(n)).join(', ')

      noteName.innerHTML = soundingChordName
      notePronunciation.innerHTML = soundingChordNotes

      if (transposition !== 'C') {
        const writtenChordName = `${formatNoteDisplay(writtenRoot)}${displayQuality} (${degreeWithExt})`
        const writtenChordNotes = chordNotes.map(n => musicPlayer.transposeNote(n, transposition)).map(n => formatNoteDisplay(n)).join(', ')

        writtenNote.innerHTML = writtenChordName
        writtenNotePronunciation.innerHTML = writtenChordNotes
        writtenNote.classList.add('pulse')
        setTimeout(() => writtenNote.classList.remove('pulse'), 200)
      } else {
        writtenNote.innerHTML = ''
        writtenNotePronunciation.innerHTML = ''
      }

      noteName.classList.add('pulse')
      setTimeout(() => noteName.classList.remove('pulse'), 200)

      if (withVoice) {
        const chordNotesPlain = chordNotes.map(n => removeOctave(n)).join(', ')
        musicPlayer.speak(`${degreeNotation} ${chordNotesPlain}`, voiceSpeed)
      }

      for (let measure = 0; measure < measuresPerChord; measure++) {
        if (shouldStopLoop) break

        if (measure === 0 && musicPlayer.isDrumsEnabled() && rhythmPattern) {
          const drumPattern = getDrumPatternForRhythm(rhythmPattern.name)
          if (drumPattern) {
            const timedPattern = createDrumPatternForBeats(bpm, drumPattern)
            for (let m = 0; m < measuresPerChord; m++) {
              const measureOffset = m * (beatDuration * beatsPerMeasure)
              timedPattern.pattern.forEach(hit => {
                setTimeout(() => {
                  if (!shouldStopLoop) {
                    drumMachine.playVoice(hit.voice, hit.velocity)
                  }
                }, hit.time * 1000 + measureOffset)
              })
            }
          }
        }

        const rootNote = removeOctave(root)
        if (accompaniment.isInstrumentEnabled('bass')) {
          accompaniment.playBassNote(rootNote, (beatDuration * beatsPerMeasure) / 1000)
        }

        const accompChordNotes = chordNotes.map(n => removeOctave(n))
        if (accompaniment.isInstrumentEnabled('piano')) {
          accompaniment.playPianoChord(accompChordNotes, (beatDuration * beatsPerMeasure) / 1000)
        }
        if (accompaniment.isInstrumentEnabled('rhodes')) {
          accompaniment.playRhodesChord(accompChordNotes, (beatDuration * beatsPerMeasure) / 1000)
        }
        if (accompaniment.isInstrumentEnabled('guitar')) {
          accompaniment.playGuitarChord(accompChordNotes, (beatDuration * beatsPerMeasure) / 1000)
        }

        for (let beat = 0; beat < beatsPerMeasure; beat++) {
          if (shouldStopLoop) break

          if (useMetronome) {
            const isAccent = beat === 0
            musicPlayer.playMetronomeClick(isAccent)
          }

          const chordDuration = (beatDuration) / 1000

          const chordPlayPromises = chordNotes.map(noteName => {
            const noteObj = musicPlayer.getNote(noteName)
            if (noteObj) {
              return musicPlayer.playNote(noteObj.frequency, chordDuration)
            }
            return Promise.resolve()
          })

          await Promise.all(chordPlayPromises)
          beatCount += 1
        }
      }
    }
  }

  function getRhythmDuration(pattern: number[], index: number): number {
    const patternIndex = index % pattern.length
    return pattern[patternIndex]
  }

  const followMeGame = new FollowMeGame(musicPlayer)
  const followMeStartBtn = document.querySelector<HTMLButtonElement>('#follow-me-start-btn')!
  const followMeRepeatBtn = document.querySelector<HTMLButtonElement>('#follow-me-repeat-btn')!
  const followMeStopBtn = document.querySelector<HTMLButtonElement>('#follow-me-stop-btn')!
  const followMeResetBtn = document.querySelector<HTMLButtonElement>('#follow-me-reset-btn')!
  const followMeStatus = document.querySelector<HTMLDivElement>('#follow-me-status')!
  const followMeLevel = document.querySelector<HTMLSpanElement>('#follow-me-level')!
  const followMeKeyboard = document.querySelector<HTMLDivElement>('#follow-me-keyboard')!
  const instrumentSettings = document.querySelector<HTMLDivElement>('#instrument-settings')!
  const gameBpmSlider = document.querySelector<HTMLInputElement>('#game-bpm-slider')!
  const gameBpmValue = document.querySelector<HTMLSpanElement>('#game-bpm-value')!
  const gameRhythmSelect = document.querySelector<HTMLSelectElement>('#game-rhythm-select')!
  const gameMetronomeEnabled = document.querySelector<HTMLInputElement>('#game-metronome-enabled')!

  followMeGame.setStateChangeCallback((state: GameState, level: number) => {
    followMeLevel.textContent = level.toString()

    switch (state) {
      case 'ready':
        followMeStatus.textContent = 'Pronto para começar'
        followMeStatus.className = 'status-indicator'
        followMeStartBtn.style.display = 'inline-block'
        followMeRepeatBtn.style.display = 'none'
        followMeStopBtn.style.display = 'none'
        followMeResetBtn.style.display = 'none'
        followMeKeyboard.style.display = 'none'
        break
      case 'playing':
        followMeStatus.textContent = 'Tocando sequência...'
        followMeStatus.className = 'status-indicator status-playing'
        followMeStartBtn.style.display = 'none'
        followMeRepeatBtn.style.display = 'none'
        followMeStopBtn.style.display = 'inline-block'
        followMeResetBtn.style.display = 'none'
        followMeKeyboard.style.display = 'none'
        break
      case 'listening':
        followMeStatus.textContent = 'Sua vez! Repita a sequência'
        followMeStatus.className = 'status-indicator status-listening'
        followMeStartBtn.style.display = 'none'
        followMeRepeatBtn.style.display = 'inline-block'
        followMeStopBtn.style.display = 'inline-block'
        followMeResetBtn.style.display = 'none'
        followMeKeyboard.style.display = 'grid'
        break
      case 'correct':
        followMeStatus.textContent = 'Correto! Próximo nível...'
        followMeStatus.className = 'status-indicator status-correct'
        followMeRepeatBtn.style.display = 'none'
        followMeStopBtn.style.display = 'inline-block'
        followMeResetBtn.style.display = 'none'
        followMeKeyboard.style.display = 'none'
        break
      case 'wrong':
        followMeStatus.textContent = 'Ops! Tente novamente'
        followMeStatus.className = 'status-indicator status-wrong'
        followMeRepeatBtn.style.display = 'none'
        followMeStopBtn.style.display = 'inline-block'
        followMeResetBtn.style.display = 'none'
        followMeKeyboard.style.display = 'none'
        break
      case 'completed':
        followMeStatus.textContent = 'Parabéns! Você completou todos os níveis!'
        followMeStatus.className = 'status-indicator status-completed'
        followMeStartBtn.style.display = 'inline-block'
        followMeRepeatBtn.style.display = 'none'
        followMeStopBtn.style.display = 'none'
        followMeResetBtn.style.display = 'none'
        followMeKeyboard.style.display = 'none'
        break
      case 'stopped':
        followMeStatus.textContent = 'Jogo interrompido'
        followMeStatus.className = 'status-indicator'
        followMeStartBtn.style.display = 'inline-block'
        followMeRepeatBtn.style.display = 'none'
        followMeStopBtn.style.display = 'none'
        followMeResetBtn.style.display = 'none'
        followMeKeyboard.style.display = 'none'
        break
    }
  })

  function renderFollowMeKeyboard() {
    const selectedScale = scaleSelect.value
    const notes = musicPlayer.getScaleNotes(selectedScale)
    if (!notes) return

    followMeKeyboard.innerHTML = notes.map(note =>
      `<button class="follow-me-key" data-note="${note}">${formatNoteDisplay(note)}</button>`
    ).join('')

    followMeKeyboard.querySelectorAll('.follow-me-key').forEach(button => {
      button.addEventListener('click', async () => {
        const note = (button as HTMLButtonElement).dataset.note!
        await followMeGame.playUserNote(note)
      })
    })
  }

  rhythmPatterns.forEach(rhythm => {
    const option = document.createElement('option')
    option.value = rhythm.name
    option.textContent = `${rhythm.name} - ${rhythm.description}`
    gameRhythmSelect.appendChild(option)
  })

  gameBpmSlider.addEventListener('input', () => {
    const bpm = parseInt(gameBpmSlider.value)
    gameBpmValue.textContent = bpm.toString()
    followMeGame.setBPM(bpm)
  })

  gameRhythmSelect.addEventListener('change', () => {
    const selectedRhythm = rhythmPatterns.find(r => r.name === gameRhythmSelect.value)
    if (selectedRhythm) {
      followMeGame.setRhythmPattern(selectedRhythm.pattern)
    }
  })

  gameMetronomeEnabled.addEventListener('change', () => {
    followMeGame.setMetronomeEnabled(gameMetronomeEnabled.checked)
  })

  const gameModeRadios = document.querySelectorAll<HTMLInputElement>('input[name="game-mode"]')
  gameModeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement
      const mode = target.value as 'click' | 'instrument'
      followMeGame.setGameMode(mode)

      if (mode === 'instrument') {
        instrumentSettings.style.display = 'block'
      } else {
        instrumentSettings.style.display = 'none'
      }
    })
  })

  followMeGame.setRhythmPattern(rhythmPatterns[0].pattern)

  scaleSelect.addEventListener('change', () => {
    const selectedScale = scaleSelect.value
    followMeGame.setScale(selectedScale)
    if (followMeGame.getState() === 'listening') {
      renderFollowMeKeyboard()
    }
    updateKeySignatureDisplay()
  })

  followMeStartBtn.addEventListener('click', async () => {
    const selectedScale = scaleSelect.value
    followMeGame.setScale(selectedScale)
    await followMeGame.startGame()
    renderFollowMeKeyboard()
  })

  followMeRepeatBtn.addEventListener('click', async () => {
    await followMeGame.repeatSequence()
  })

  followMeStopBtn.addEventListener('click', () => {
    followMeGame.stop()
  })

  followMeResetBtn.addEventListener('click', () => {
    followMeGame.reset()
  })

  followMeGame.setScale(scaleSelect.value)

  const tuner = new ChromaticTuner()
  const tunerToggleBtn = document.querySelector<HTMLButtonElement>('#tuner-toggle-btn')!
  const tunerToneBtn = document.querySelector<HTMLButtonElement>('#tuner-tone-btn')!
  const tunerNote = document.querySelector<HTMLDivElement>('#tuner-note')!
  const tunerOctave = document.querySelector<HTMLDivElement>('#tuner-octave')!
  const tunerCents = document.querySelector<HTMLDivElement>('#tuner-cents')!
  const tunerFrequency = document.querySelector<HTMLDivElement>('#tuner-frequency')!
  const tunerNeedle = document.querySelector<HTMLDivElement>('#tuner-needle')!
  const tunerReferenceSlider = document.querySelector<HTMLInputElement>('#tuner-reference-slider')!
  const tunerReferenceValue = document.querySelector<HTMLSpanElement>('#tuner-reference-value')!

  tuner.setStateChangeCallback((state: TunerState) => {
    if (state.detectedNote && state.detectedFrequency !== null) {
      tunerNote.textContent = state.detectedNote
      tunerOctave.textContent = state.octave !== null ? `Oitava ${state.octave}` : ''
      tunerCents.textContent = `${state.cents > 0 ? '+' : ''}${state.cents}¢`
      tunerFrequency.textContent = `${state.detectedFrequency.toFixed(1)}Hz`

      const needlePosition = Math.max(-50, Math.min(50, state.cents))
      const needlePercent = ((needlePosition + 50) / 100) * 100
      tunerNeedle.style.left = `${needlePercent}%`

      if (Math.abs(state.cents) <= 5) {
        tunerNote.className = 'tuner-note in-tune'
        tunerCents.className = 'tuner-cents in-tune'
      } else if (state.cents > 0) {
        tunerNote.className = 'tuner-note sharp'
        tunerCents.className = 'tuner-cents sharp'
      } else {
        tunerNote.className = 'tuner-note flat'
        tunerCents.className = 'tuner-cents flat'
      }
    } else if (state.isActive) {
      tunerNote.textContent = '-'
      tunerOctave.textContent = ''
      tunerCents.textContent = '0¢'
      tunerFrequency.textContent = '---Hz'
      tunerNote.className = 'tuner-note'
      tunerCents.className = 'tuner-cents'
      tunerNeedle.style.left = '50%'
    }
  })

  tunerToggleBtn.addEventListener('click', async () => {
    if (tuner.isActive()) {
      tuner.stop()
      tunerToggleBtn.innerHTML = '🎤 Afinador'
      tunerToggleBtn.className = 'btn btn-primary btn-compact'
    } else {
      const success = await tuner.start()
      if (success) {
        tunerToggleBtn.innerHTML = '⏹ Parar'
        tunerToggleBtn.className = 'btn btn-stop btn-compact'
      } else {
        alert('Erro ao acessar o microfone. Verifique as permissões do navegador.')
      }
    }
  })

  tunerToneBtn.addEventListener('click', () => {
    tuner.playReferenceTone()
    if (tuner.isToneActive()) {
      tunerToneBtn.innerHTML = '⏹ Parar Tom'
      tunerToneBtn.className = 'btn btn-stop btn-compact'
    } else {
      tunerToneBtn.innerHTML = '♪ 440Hz'
      tunerToneBtn.className = 'btn btn-secondary btn-compact'
    }
  })

  tunerReferenceSlider.addEventListener('input', () => {
    const frequency = parseInt(tunerReferenceSlider.value)
    tunerReferenceValue.textContent = frequency.toString()
    tuner.setReferenceFrequency(frequency)
  })
}
