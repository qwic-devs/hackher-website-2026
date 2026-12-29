import { contributors } from '../data/content.js'
import './credits.css'

const COPIES = 8

export default function Credits() {
  return (
    <div className="credits">
      <p className="credits-title">Website by</p>
      <div className="credits-strip">
        <div className="credits-track">
          {Array.from({ length: COPIES }, (_, copy) => (
            <ul key={copy} aria-hidden={copy > 0}>
              {contributors.map((p) => (
                <li key={p.name}>
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noreferrer" tabIndex={copy > 0 ? -1 : undefined}>{p.name}</a>
                  ) : (
                    <span className="credits-name">{p.name}</span>
                  )}
                  <span>{p.role}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}