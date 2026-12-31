import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '@fontsource/aboreto/400.css'
import '@fontsource/adamina/400.css'
import './site.css'

// The bar at the top of the info pages. The game screens have their own.
export default function Nav() {
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && navigate('/')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <header className="site-nav">
      <Link to="/" className="site-brand">hackHer 2027</Link>
      <nav aria-label="Main">
        <Link to="/info#about">About</Link>
        <Link to="/info#sponsors">Sponsors</Link>
        <Link to="/info#faq">FAQ</Link>
        <Link to="/apply-menu" className="site-apply">Apply</Link>
      </nav>
    </header>
  )
}