import { Link } from 'react-router-dom'
import Credits from './Credits.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Link to="/code-of-conduct">Code of Conduct</Link>
        <Link to="/apply" className="footer-apply">Apply now →</Link>
      </div>
    <Credits />  
    </footer>
  )
}
