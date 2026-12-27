import { Link } from 'react-router-dom'
import { socials } from '../data/content.js'
import { socialIcons } from './Icons.jsx'

const links = [
  { label: 'About', hash: '#about' },
  { label: 'Sponsors', hash: '#sponsors' },
  { label: 'FAQ', hash: '#faq' },
]

export default function Nav() {
  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Main">
        <ul className="nav-links">
          {links.map((l) => (
            <li key={l.hash}>
              <Link to={{ pathname: '/info', hash: l.hash }}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <ul className="nav-socials">
          {socials.map((s) => {
            const Icon = socialIcons[s.icon]
            return (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noreferrer" aria-label={`HackHer on ${s.name}`}>
                  <Icon />
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}