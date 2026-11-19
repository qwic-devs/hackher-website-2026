import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="section container narrow">
      <h1 className="page-title">Page not found</h1>
      <p className="lede">That page doesn&rsquo;t exist.</p>
      <Link to="/" className="gradient-btn">Back to HackHer</Link>
    </section>
  )
}
