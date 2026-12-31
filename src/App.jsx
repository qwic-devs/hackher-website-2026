import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import Static from './pages/Static.jsx'
import SoundToggle from './components/SoundToggle.jsx'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Apply from './pages/Apply.jsx'
import ApplyMenu from './pages/ApplyMenu.jsx'
import CodeOfConduct from './pages/CodeOfConduct.jsx'
import Creator from './pages/Creator.jsx'
import Login from './pages/Login.jsx'
import Menu from './pages/Menu.jsx'
import NotFound from './pages/NotFound.jsx'

function ScrollManager() {
  const { pathname, hash, key } = useLocation() // key changes on every click, even on the same link
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash, key])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  // These screens have their own game layout, so no site nav or footer.
  const isGameScreen = ['/', '/apply-menu', '/login', '/apply', '/apply/create'].includes(pathname)

  return (
    <>
      <ScrollManager />
      {isGameScreen && <SoundToggle />}
      <a className="skip-link" href="#main">Skip to content</a>
      {!isGameScreen && <Nav />}
      <main id="main">
<Routes>
          <Route path="/" element={<Menu />} />
          <Route path="/info" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/apply-menu" element={<ApplyMenu />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/apply/create" element={<Creator />} />
          <Route path="/code-of-conduct" element={<CodeOfConduct />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isGameScreen && <Footer />}
      {!isGameScreen && <Static />}
    </>
  )
}