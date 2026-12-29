import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import '@fontsource/aboreto/400.css'
import '@fontsource/adamina/400.css'
import { getUser, logIn, resendCode, RESEND_SECONDS, sendReset, signUp, verifyCode } from '../lib/auth.js'
import Static from './Static.jsx'
import { hoverSound, clickSound } from './sound.js'
import './login.css'

// Corner points copied from the Figma frame (1454 x 1024).
const OUTER = '406,155 434,127 702,127 721,145 1006,145 1046,186 1046,899 1005,940 431,940 406,915'
const INNER = '415,172 441,145 702,145 720,163 998,163 1035,201 1035,885 998,923 439,923 415,899'

// Queen's filters out our codes, so ask for a personal address instead.
const isQueens = (email) => /[@.]queensu\.ca$/i.test(email.trim())

// What each screen says.
const SCREENS = {
  signup: { title: 'Create account', button: 'Create account ▶', hint: 'Use a personal email, like Gmail. School inboxes often block our codes.' },
  login: { title: 'Login', button: 'Enter ▶', hint: '' },
  verify: { title: 'Verify', button: 'Verify ▶', hint: '' },
  forgot: { title: 'Forgot password', button: 'Send code ▶', hint: 'We’ll email you a code so you can choose a new password.' },
  reset: { title: 'New password', button: 'Save password ▶', hint: '' },
}

// New Game starts on "Create account", Saved Game starts on "Login".
// New accounts enter an emailed code once. After that it's just email and password.
export default function Login() {
  const { state } = useLocation() // remembers if they picked New Game or Saved Game
  const navigate = useNavigate()
  const codeInput = useRef(null)
  const [screen, setScreen] = useState(state?.game === 'saved' ? 'login' : 'signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [wait, setWait] = useState(0)

  const needsCode = screen === 'verify' || screen === 'reset'
  const needsPassword = screen !== 'verify' && screen !== 'forgot'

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
    if (needsCode) codeInput.current?.focus()
  }, [needsCode])

  function show(next, message = '') {
    setScreen(next)
    setCode('')
    setError('')
    setNotice(message)
  }

  const codeSent = () => `We emailed a code to ${email.trim().toLowerCase()}. Check spam too.`

  function showCodeScreen(next) {
    show(next, codeSent())
    setWait(RESEND_SECONDS)
  }

  async function sendAgain() {
    setBusy(true)
    setError('')
    const result = await (screen === 'reset' ? sendReset(email) : resendCode(email))
    setBusy(false)
    if (result.error) return setError(result.error.message)
    setNotice(codeSent())
    setWait(RESEND_SECONDS)
  }

  // Runs the current screen's action. Returns an error, or nothing if it worked.
  async function submit() {
    if ((screen === 'signup' || screen === 'forgot') && isQueens(email)) {
      return { message: 'Queen’s blocks our codes. Use a personal email, like Gmail.' }
    }
    if (screen === 'signup') {
      const { error } = await signUp(email, password)
      if (!error) showCodeScreen('verify')
      return error
    }
    if (screen === 'forgot') {
      const { error } = await sendReset(email)
      if (error) return error
      setPassword('')
      showCodeScreen('reset')
      setNotice(`If ${email.trim().toLowerCase()} has an account, we emailed it a code. Check spam too.`)
      return
    }
    if (screen === 'login') {
      const { error } = await logIn(email, password)
      if (error?.code === 'not_verified') {
        await resendCode(email) // if it's too soon to resend, the last code still works
        return showCodeScreen('verify')
      }
      if (error) return error
    } else {
      const { error } = await verifyCode(email, code, password, screen === 'reset' ? 'recovery' : 'signup')
      if (error) return error
    }
    navigate('/apply', { replace: true, state })
  }

  async function onSubmit(e) {
    e.preventDefault()
    clickSound()
    setBusy(true)
    setError('')
    const problem = await submit()
    setBusy(false)
    if (problem) setError(problem.message)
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
          <h1>{SCREENS[screen].title}</h1>

          {needsCode ? (
            <>
              <label className="email-label" htmlFor="code">Code</label>
              <input
                key="code"
                id="code"
                ref={codeInput}
                className="email-input"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={10}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </>
          ) : (
            <>
              <label className="email-label" htmlFor="email">Email</label>
              <input
                key="email"
                id="email"
                className="email-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); setNotice('') }}
              />
            </>
          )}

          {needsPassword && (
            <>
              <label className="code-label" htmlFor="password">{screen === 'reset' ? 'New password' : 'Password'}</label>
              <input
                key={screen}
                id="password"
                className="code-input"
                type="password"
                autoComplete={screen === 'login' ? 'current-password' : 'new-password'}
                placeholder={screen === 'login' ? '' : 'at least 8 characters'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
              />
            </>
          )}

          {screen === 'login' && (
            <button type="button" className="again" onClick={() => { clickSound(); show('forgot') }}>forgot password?</button>
          )}
          {needsCode && (
            <button type="button" className="again" disabled={busy || wait > 0} onClick={() => { clickSound(); sendAgain() }}>
              {wait > 0 ? `send again in ${wait}s` : 'send again'}
            </button>
          )}

          <button type="submit" className="go" disabled={busy} onMouseEnter={hoverSound}>
            {busy ? 'Loading…' : SCREENS[screen].button}
          </button>

          <p className={`message ${error ? 'is-error' : ''}`} role="status">{error || notice || SCREENS[screen].hint}</p>

          <button type="button" className="swap" disabled={busy} onClick={() => { clickSound(); show(screen === 'login' || screen === 'verify' ? 'signup' : 'login') }}>
            {screen === 'login' ? 'New here? Create an account' : screen === 'verify' ? 'Wrong email? Go back' : screen === 'signup' ? 'Have an account? Log in' : 'Back to login'}
          </button>
        </form>

        <Link to="/apply-menu" className="login-back" {...link}>Esc ← Back</Link>
      </div>
      <Static />
    </div>
  )
}