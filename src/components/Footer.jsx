import { Link } from 'react-router-dom'
import Credits from './Credits.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          Made with love by <strong>Queen&rsquo;s Women in Computing</strong>
        </p>
        <Link to="/apply" className="footer-apply">Apply now →</Link>
      </div>
    <Credits />  
    </footer>
  )
}
