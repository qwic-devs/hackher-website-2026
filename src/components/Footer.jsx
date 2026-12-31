import { Link } from 'react-router-dom'
import { socials } from '../data/content.js'
import { socialIcons } from './Icons.jsx'
import Credits from './Credits.jsx'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-links">
        <Link to="/">Esc ← Back</Link>
        <Link to="/code-of-conduct">Code of Conduct</Link>
        <ul>
          {socials.map((s) => {
            const Icon = socialIcons[s.icon]
            return (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noreferrer" aria-label={`QWIC on ${s.name}`}><Icon /></a>
              </li>
            )
          })}
        </ul>
      </div>
      <p>Made with love by Queen’s Women in Computing</p>
      <Credits />
    </footer>
  )
}