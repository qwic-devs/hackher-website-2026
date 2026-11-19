import { welcome, welcomePhotos, features, sponsors, faq } from '../data/content.js'
import { featureIcons } from './Icons.jsx'

const COLLAGE_TINTS = ['#f0c0e6', '#c9bde6', '#e8a9d4', '#d9cff2', '#f2b8d8', '#bfb0e3']

// Six photos in a 3×3 grid: the first fills the top-left 2×2, the rest wrap
// around it (two down the right side, three along the bottom).
function Collage({ photos }) {
  return (
    <ul className="collage">
      {photos.slice(0, 6).map((p, i) => (
        <li
          key={i}
          className="collage-tile"
          style={p.src ? undefined : { background: COLLAGE_TINTS[i % COLLAGE_TINTS.length] }}
        >
          {p.src ? (
            <img src={p.src} alt={p.alt} loading="lazy" />
          ) : (
            <span className="collage-placeholder">{p.caption}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export function Welcome() {
  return (
    <section id="about" className="section container welcome" aria-labelledby="about-title">
      <div className="welcome-text">
        <h2 id="about-title">Welcome to HackHer</h2>
        {welcome.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
        <p className="signoff">with love, the HackHer Team &lt;3</p>
      </div>
      <Collage photos={welcomePhotos} />
    </section>
  )
}

export function Features() {
  return (
    <section className="section container" aria-labelledby="features-title">
      <h2 id="features-title">What to Expect</h2>
      <ul className="features">
        {features.map((f) => {
          const Icon = featureIcons[f.icon]
          return (
            <li key={f.title} className="feature" style={{ '--accent': f.accent }}>
              <div className="feature-card">
                {Icon && <Icon />}
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function Sponsors() {
  return (
    <section id="sponsors" className="section container" aria-labelledby="sponsors-title">
      <h2 id="sponsors-title">Sponsors</h2>
      <p className="lede">{sponsors.blurb}</p>
      {sponsors.packageUrl ? (
        <a className="gradient-btn" href={sponsors.packageUrl} target="_blank" rel="noreferrer">
          HackHer&rsquo;s Sponsorship Package
        </a>
      ) : (
        <span className="gradient-btn is-disabled" title="Coming soon">
          HackHer&rsquo;s Sponsorship Package
        </span>
      )}

      <h3 className="past-sponsors-title">Past Sponsors</h3>
      <ul className="sponsor-grid">
        {sponsors.past.map((s, i) => {
          const inner = s.logo ? <img src={s.logo} alt={s.name} loading="lazy" /> : null
          return (
            <li key={i} className="sponsor-tile">
              {s.href && s.logo ? (
                <a href={s.href} target="_blank" rel="noreferrer">{inner}</a>
              ) : (
                inner
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function FAQ() {
  return (
    <section id="faq" className="section container" aria-labelledby="faq-title">
      <h2 id="faq-title">FAQ</h2>
      <div className="faq-list">
        {faq.map((item, i) => (
          <details key={i} className="faq-item">
            <summary>
              <span>{item.q}</span>
              <span className="faq-toggle" aria-hidden="true" />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
