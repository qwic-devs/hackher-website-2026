import { Link } from 'react-router-dom'
import { event, welcome, features, sponsors, faq } from '../data/content.js'

export function About() {
  return (
    <section id="about" className="site-section about" aria-labelledby="about-title">
      <div>
        <h1 id="about-title">About</h1>
        <p className="event-line">{event.dates}<br />{event.location}<br />{event.format}</p>
        {welcome.map((text) => <p key={text}>{text}</p>)}
        <Link to="/apply-menu" className="game-btn">Apply ▶</Link>
      </div>
      <div className="about-art" aria-hidden="true" />
      <ul className="features">
        {features.map((f) => (
          <li key={f.title}>
            <h2>{f.title}</h2>
            <p>{f.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Sponsors() {
  const past = sponsors.past.filter((s) => s.logo) // only show real logos
  return (
    <section id="sponsors" className="site-section" aria-labelledby="sponsors-title">
      <h2 id="sponsors-title">Sponsors</h2>
      <p>{sponsors.blurb}</p>
      {sponsors.packageUrl && (
        <a className="game-btn" href={sponsors.packageUrl} target="_blank" rel="noreferrer">Sponsorship package ▶</a>
      )}
      {past.length > 0 && (
        <>
          <h3>Past sponsors</h3>
          <ul className="sponsor-logos">
            {past.map((s) => <li key={s.name}><img src={s.logo} alt={s.name} loading="lazy" /></li>)}
          </ul>
        </>
      )}
    </section>
  )
}

export function FAQ() {
  return (
    <section id="faq" className="site-section" aria-labelledby="faq-title">
      <h2 id="faq-title">FAQ</h2>
      {faq.map((item) => (
        <details key={item.q} className="faq-item">
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </section>
  )
}