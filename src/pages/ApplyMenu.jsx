import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '@fontsource/aboreto/400.css'
import '@fontsource/adamina/400.css'
import Static from './Static.jsx'
import { hoverSound, clickSound } from './sound.js'
import './apply-menu.css'

export default function ApplyMenu() {
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && navigate('/')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  // The Apply page checks if they're logged in and opens the right application.
  const play = (game) => {
    clickSound()
    navigate('/apply', { state: { game } })
  }

  const link = { onMouseEnter: hoverSound, onClick: clickSound }

  return (
    <div className="apply-menu">
      <div className="apply-stage">
        <Link to="/" className="apply-brand" {...link}>HackHer 2027</Link>
        <nav className="apply-nav">
          <Link to="/info#about" {...link}>About</Link>
          <Link to="/info#sponsors" {...link}>Sponsors</Link>
        </nav>

        <button className="apply-card new-game" onMouseEnter={hoverSound} onClick={() => play('new')}>
          <span className="card-frame" />
          <span className="card-title">New Game</span>
          <span className="card-text">Start fresh.</span>
        </button>

        <button className="apply-card saved-game" onMouseEnter={hoverSound} onClick={() => play('saved')}>
          <span className="card-frame" />
          <span className="card-title">Saved Game</span>
          <span className="card-text">Already started an application?</span>
        </button>

        <Link to="/" className="esc-back" {...link}>Esc ← Back</Link>
      </div>
      <Static />
    </div>
  )
}