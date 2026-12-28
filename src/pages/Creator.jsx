import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Static from './Static.jsx'
import { hoverSound, clickSound } from './sound.js'
import './creator.css'
import AvatarModel from '../components/AvatarModel.jsx'
import { HAIR_STYLES } from '../data/hairstyles.js'

const SKIN_TONES = ['#f6d7c3', '#e8c39e', '#c99a6b', '#9c6b4a', '#6b4531', '#3d251a']
const HAIR_COLORS = ['#f5e6c8', '#d9b382', '#7a4b2a', '#1c1c1c', '#b03a5b', '#6b4cff']
const EYE_COLORS = ['#8b2f2f', '#4a6fa5', '#3d7a5a', '#7a5c3d', '#1a1a1a', '#c9a227', '#b03a5b', '#6b4cff']
const LIP_COLORS = ['#d98c7a', '#b03a5b', '#8b2f2f', '#6b4cff', '#1a1a1a', '#e8c39e']

function Swatches({ label, colors, value, onPick, round }) {
  return (
    <div className="control-group">
      <p className="control-label">{label}</p>
      <div className="swatch-row">
        {colors.map((c, i) => (
          <button
            key={c}
            className={`swatch ${round ? 'round' : ''} ${value === c ? 'active' : ''}`}
            style={{ background: c }}
            aria-label={`${label} ${i + 1}`}
            aria-pressed={value === c}
            onClick={() => { clickSound(); onPick(c) }}
          />
        ))}
      </div>
    </div>
  )
}

const CATEGORIES = [
  { id: 'hair', label: 'Hair', icon: '✦' },
  { id: 'eyes', label: 'Eyes', icon: '◉' },
  { id: 'skin', label: 'Skin', icon: '❖' },
  { id: 'makeup', label: 'Makeup', icon: '✧' },
]

const DEFAULT = {
  skinTone: SKIN_TONES[1],
  hairStyle: 'short_bob',
  hairColor: HAIR_COLORS[0],
  eyeColor: EYE_COLORS[0],
  lipColor: '#d98c7a',
}

export function loadDraft() {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem('avatar_draft') || '{}') }
  } catch {
    return DEFAULT
  }
}

// onClose is set when the creator is opened on top of the application form.
export default function Creator({ onClose }) {
  const navigate = useNavigate()
  const [category, setCategory] = useState('hair')
  const [character, setCharacter] = useState(loadDraft)

  const update = (key, value) => {
    const next = { ...character, [key]: value }
    setCharacter(next)
    localStorage.setItem('avatar_draft', JSON.stringify(next))
  }

  const reset = () => {
    clickSound()
    setCharacter(DEFAULT)
    localStorage.removeItem('avatar_draft')
  }

  const next = () => {
    clickSound()
    localStorage.setItem('avatar_draft', JSON.stringify(character))
    if (onClose) onClose()
    else navigate('/')
  }

  return (
    <div className="creator">
      <div className="creator-stage">
        <header className="creator-top">
          <span>Character Creation</span>
          <span className="creator-brand">HackHer 2027</span>
        </header>

        {/* Center Avatar Preview */}
        <div className="creator-preview">
          <div className="preview-glow" />
          <div className="avatar-canvas-wrap">
            <AvatarModel character={character} />
          </div>
        </div>

        {/* Right Panel */}
        <aside className="creator-panel">
          <div className="category-rail">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                className={`cat-btn ${category === cat.id ? 'active' : ''}`}
                onClick={() => { clickSound(); setCategory(cat.id) }}
                onMouseEnter={hoverSound}
                title={cat.label}
                aria-label={cat.label}
              >
                {cat.icon}
              </button>
            ))}
          </div>

          <div className="control-box">
            {category === 'hair' && (
              <>
                <div className="control-group">
                  <p className="control-label">Hair Style</p>
                  <div className="thumb-grid">
                    {HAIR_STYLES.map((style) => (
                      <button
                        key={style.id}
                        className={`thumb ${character.hairStyle === style.id ? 'active' : ''}`}
                        aria-pressed={character.hairStyle === style.id}
                        onClick={() => { clickSound(); update('hairStyle', style.id) }}
                        onMouseEnter={hoverSound}
                      >
                        {style.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Swatches label="Hair Color" colors={HAIR_COLORS} value={character.hairColor} onPick={(c) => update('hairColor', c)} />
              </>
            )}
            {category === 'skin' && (
              <Swatches label="Skin Tone" colors={SKIN_TONES} value={character.skinTone} onPick={(c) => update('skinTone', c)} />
            )}
            {category === 'eyes' && (
              <Swatches round label="Eye Color" colors={EYE_COLORS} value={character.eyeColor} onPick={(c) => update('eyeColor', c)} />
            )}
            {category === 'makeup' && (
              <Swatches round label="Lip Color" colors={LIP_COLORS} value={character.lipColor} onPick={(c) => update('lipColor', c)} />
            )}
          </div>
        </aside>

        <div className="creator-bottom-left">
          <button className="hud-btn" onClick={reset} onMouseEnter={hoverSound}>Reset</button>
          {onClose
            ? <button className="hud-btn" onClick={() => { clickSound(); onClose() }}>← Back</button>
            : <Link to="/" className="hud-btn" onClick={clickSound}>Skip</Link>}
        </div>
        <div className="creator-bottom-right">
          <button className="hud-btn primary" onClick={next} onMouseEnter={hoverSound}>Save →</button>
        </div>
      </div>
      <Static />
    </div>
  )
}