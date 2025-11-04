import './styles/variables.css'
import './style.css'
import { MusicScalePlayer } from './musicPlayer'
import { setupUI } from './ui'

const musicPlayer = new MusicScalePlayer()
setupUI(musicPlayer)
