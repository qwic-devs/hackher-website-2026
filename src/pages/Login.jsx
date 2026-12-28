import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import '@fontsource/aboreto/400.css'
import '@fontsource/adamina/400.css'
import { sendCode, verifyCode, getUser, RESEND_SECONDS } from '../lib/auth.js'
import Static from './Static.jsx'
import { hoverSound, clickSound } from './sound.js'
import './login.css'

// Corner points copied from the Figma frame (1454 x 1024).
const OUTER = '406,155 434,127 702,127 721,145 1006,145 1046,186 1046,899 1005,940 431,940 406,915'
const INNER = '415,172 441,145 702,145 720,163 998,163 1035,201 1035,885 998,923 439,923 415,899'

// Queen's filters out our codes, so ask for a personal address instead.
const isQueens = (email) => /[@.]queensu\.ca$/i.test(email.trim())

// New Game shows "Create account", Saved Game shows "Login". Both use an
// emailed code. The Apply page then opens the right application.
export default function Login() {
  const { state } = useLocation() // remembers if they picked New Game or Saved Game
  const isNew = state?.game !== 'saved'
  const navigate = useNavigate()
  const codeInput = useRef(null)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [wait, setWait] = useState(0)

  // Count down until "send again" works.
  useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && navigate('/apply-menu')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  // Already logged in? Go straight to the application.
  useEffect(() => {
    getUser().then(({ data }) => data && navigate('/apply', { replace: true, state }))
  }, [navigate, state])

  useEffect(() => {
    if (sent) codeInput.current?.focus()
  }, [sent])

  async function send() {
    if (isQueens(email)) {
      setError('Queen’s blocks our codes. Use a personal email, like Gmail.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    const result = await sendCode(email)
    setBusy(false)
    if (result.error) return setError(result.error.message)
    setSent(true)
    setCode('')
    setWait(RESEND_SECONDS)
    setNotice(`We emailed a code to ${email.trim().toLowerCase()}. Check spam too.`)
  }

  async function onSubmit(e) {
    e.preventDefault()
    clickSound()
    if (!sent) return send()
    setBusy(true)
    setError('')
    const result = await verifyCode(email, code)
    if (result.error) {
      setBusy(false)
      setError(result.error.message)
      return
    }
    navigate('/apply', { replace: true, state })
  }

  const link = { onMouseEnter: hoverSound, onClick: clickSound }

  return (
    <div className="login">
      <div className="login-stage">
        <Link to="/" className="login-brand" {...link}>HackHer 2027</Link>
        <nav className="login-nav">
          <Link to="/info#about" {...link}>About</Link>
          <Link to="/info#sponsors" {...link}>Sponsors</Link>
        </nav>

        <svg className="login-frame" viewBox="0 0 1454 1024" aria-hidden="true">
          <polygon points={OUTER} />
          <polygon points={INNER} />
        </svg>

        <form className="login-form" onSubmit={onSubmit} noValidate>
          <h1>{isNew ? 'Create account' : 'Login'}</h1>

          <label className="email-label" htmlFor="email">Email</label>
          <input
            id="email"
            className="email-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setSent(false); setError(''); setNotice('') }}
          />

          <label className="code-label" htmlFor="code">Code</label>
          <input
            id="code"
            ref={codeInput}
            className="code-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            disabled={!sent}
            placeholder={sent ? '' : 'sent to your email'}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          {sent && (
            <button type="button" className="again" disabled={busy || wait > 0} onClick={() => { clickSound(); send() }}>
              {wait > 0 ? `send again in ${wait}s` : 'send again'}
            </button>
          )}

          <button type="submit" className="go" disabled={busy} onMouseEnter={hoverSound}>
            {busy ? 'Loading…' : sent ? 'Enter ▶' : 'Send code ▶'}
          </button>

          <p className={`message ${error ? 'is-error' : ''}`} role="status">{error || notice || 'Use a personal email, like Gmail. School inboxes often block our codes.'}</p>
        </form>

        <Link to="/apply-menu" className="login-back" {...link}>Esc ← Back</Link>
      </div>
      <Static />
    </div>
  )
}