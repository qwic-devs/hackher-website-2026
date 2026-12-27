import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Static from './Static.jsx'
import '@fontsource/aboreto/400.css'
import { setSound, hoverSound, clickSound } from './sound.js'
import './menu.css'

const items = [
  { label: 'Apply', to: '/apply' },
  { label: 'About', to: '/info#about' },
  { label: 'Sponsors', to: '/info#sponsors' },
]

export default function Menu() {
  const navigate = useNavigate()
  const [soundOn, setSoundOn] = useState(false)

  // Stop the noise when leaving the menu.
  useEffect(() => () => setSound(false), [])

  // Arrow keys move between items. Enter on a focused link already opens it.
  useEffect(() => {
    const onKey = (e) => {
      const links = [...document.querySelectorAll('.menu-list a')]
      const i = links.indexOf(document.activeElement)
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const step = e.key === 'ArrowDown' ? 1 : -1
        const next = i < 0 ? 0 : (i + step + links.length) % links.length
        links[next].focus()
      } else if (e.key === 'Enter' && document.activeElement === document.body) {
        navigate('/apply')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <div className="menu">
      <div className="stage">
        <img className="layer" src="/menu/art.png" alt="" />
        <h1>
          <img className="layer" src="/menu/title.png" alt="HackHer 2027" />
        </h1>
        <nav aria-label="Main menu">
          <ul className="menu-list">
            {items.map((item) => (
              <li key={item.label}>
                <Link to={item.to} onMouseEnter={hoverSound} onFocus={hoverSound} onClick={clickSound}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="player">Player 01</p>
        <p className="menu-hint">Press ↵ to continue</p>
      </div>
      <button
        className="sound-toggle"
        aria-pressed={soundOn}
        onClick={() => {
          setSound(!soundOn)
          setSoundOn(!soundOn)
        }}
      >
        Sound: {soundOn ? 'on' : 'off'}
      </button>
      <Static />
    </div>
  )
}