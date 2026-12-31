import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="site-section">
      <h1>Page not found</h1>
      <p>That page doesn’t exist.</p>
      <Link to="/" className="game-btn">Back to title ▶</Link>
    </section>
  )
}