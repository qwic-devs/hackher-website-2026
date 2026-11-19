import { Link } from 'react-router-dom'
import { event } from '../data/content.js'
import { ArrowIcon } from './Icons.jsx'

export default function Hero() {
  return (
    <section className="hero container" aria-labelledby="hero-title">
      <p className="hero-meta mono">
        <span className="nowrap">{event.dates}</span> <span aria-hidden="true">·</span>{' '}
        <span className="nowrap">{event.location}</span> <span aria-hidden="true">·</span>{' '}
        <span className="nowrap">{event.format}</span>
      </p>
      <p className="hero-tagline mono gradient-text">{event.tagline}</p>
      <h1 id="hero-title" className="hero-title">HackHer</h1>
      


      <Link to="/apply" className="pill-cta mono">
        <span>Apply to HackHer 2027</span>
        <ArrowIcon />
      </Link>
    </section>
  )
}
