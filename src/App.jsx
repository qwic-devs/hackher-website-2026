import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Apply from './pages/Apply.jsx'
import Menu from './pages/Menu.jsx'
import NotFound from './pages/NotFound.jsx'

// Scroll to #about / #faq etc. after navigating, including from /apply back to /.
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const onMenu = useLocation().pathname === '/'

  return (
    <>
      <ScrollManager />
      <a className="skip-link" href="#main">Skip to content</a>
      {!onMenu && <Nav />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Menu />} />
          <Route path="/info" element={<Home />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!onMenu && <Footer />}
    </>
  )
}