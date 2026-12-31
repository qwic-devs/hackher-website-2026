import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Static from './Static.jsx'
import '@fontsource/aboreto/400.css'
import { hoverSound, clickSound } from './sound.js'
import './menu.css'

const items = [
  { label: 'Apply', to: '/apply-menu' },
  { label: 'About', to: '/info#about' },
  { label: 'Sponsors', to: '/info#sponsors' },
  { label: 'FAQ', to: '/info#faq' },
]

export default function Menu() {
  const navigate = useNavigate()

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
        navigate('/apply-menu')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <div className="menu">
      <div className="stage">
        <img className="layer" src="/menu/art.webp" alt="" />
        <h1>
          <img className="layer" src="/menu/title.webp" alt="HackHer 2027" />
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
      <Static />
    </div>
  )
}