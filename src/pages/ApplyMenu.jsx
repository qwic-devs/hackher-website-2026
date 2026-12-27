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

  const link = { onMouseEnter: hoverSound, onClick: clickSound }

  return (
    <div className="apply-menu">
      <div className="apply-stage">
        <Link to="/" className="apply-brand" {...link}>HackHer 2027</Link>
        <nav className="apply-nav">
          <Link to="/info#about" {...link}>About</Link>
          <Link to="/info#sponsors" {...link}>Sponsors</Link>
        </nav>

        <button className="apply-card new-game" onMouseEnter={hoverSound} onClick={() => { clickSound(); navigate('/apply') }}>
          <span className="card-frame" />
          <span className="card-title">New Game</span>
          <span className="card-text">Start fresh.</span>
        </button>

        <button className="apply-card saved-game" onMouseEnter={hoverSound} onClick={clickSound} aria-describedby="soon">
          <span className="card-frame" />
          <span className="card-title">Saved Game</span>
          <span className="card-text">Already started an application?</span>
          <span className="card-soon" id="soon">Coming soon</span>
        </button>

        <Link to="/" className="esc-back" {...link}>Esc ← Back</Link>
      </div>
      <Static />
    </div>
  )
}