import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getUser, RESEND_SECONDS, sendCode, verifyCode } from '../lib/auth.js'

// Queen's filters out our codes, so ask for a personal address instead.
const isQueens = (email) => /[@.]queensu\.ca$/i.test(email.trim())

export default function Login() {
  const navigate = useNavigate()
  const { state } = useLocation() // remembers if they picked New Game or Saved Game
  const [step, setStep] = useState('email') // email | code
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const codeInput = useRef(null)

  // Already logged in? Go straight to the application.
  useEffect(() => {
    getUser().then(({ data }) => data && navigate('/apply', { replace: true, state }))
  }, [navigate, state])

  // Count down to "Send again".
  useEffect(() => {
    if (secondsLeft === 0) return
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  useEffect(() => {
    if (step === 'code') codeInput.current?.focus()
  }, [step])

  async function send() {
    if (isQueens(email)) {
      setError('Queen’s blocks our codes. Use a personal email, like Gmail.')
      return
    }
    setBusy(true)
    setError('')
    const result = await sendCode(email)
    setBusy(false)
    if (result.error) {
      setError(result.error.message)
      return
    }
    setCode('')
    setSecondsLeft(RESEND_SECONDS)
    setStep('code')
  }

  async function verify() {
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

  const onSubmit = (e) => {
    e.preventDefault()
    if (step === 'email') send()
    else verify()
  }

  const changeEmail = () => {
    setError('')
    setStep('email')
  }

  return (
    <section className="section container narrow">
      <form className="login" onSubmit={onSubmit} noValidate>
        {step === 'email' ? (
          <>
            <h1>Player login</h1>
            <p>We&rsquo;ll email you a code. If you&rsquo;re new, this makes your account.</p>
            <div className="field">
              <label htmlFor="email">Personal email</label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} aria-describedby="login-hint login-error" />
            </div>
            <p className="hint" id="login-hint">School inboxes often block our codes, so use something like Gmail.</p>
          </>
        ) : (
          <>
            <h1>Enter your code</h1>
            <p>We sent it to <strong>{email.trim()}</strong>.</p>
            <div className="field">
              <label htmlFor="code">Code</label>
              <input ref={codeInput} className="login-code" id="code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} aria-invalid={!!error} aria-describedby="login-hint login-error" />
            </div>
            <p className="hint" id="login-hint">No code? Check your spam folder, or try a different email.</p>
          </>
        )}

        <p className="field-error" id="login-error" role="alert">{error}</p>

        <div className="login-actions">
          <button className="submit-btn" disabled={busy || !(step === 'email' ? email : code).trim()}>
            {step === 'email' ? (busy ? 'Sending…' : 'Send code') : (busy ? 'Checking…' : 'Log in')}
          </button>
          {step === 'code' && (
            <>
              <button type="button" className="text-btn" disabled={busy || secondsLeft > 0} onClick={send}>
                {secondsLeft > 0 ? `Send again in ${secondsLeft}s` : 'Send again'}
              </button>
              <button type="button" className="text-btn" disabled={busy} onClick={changeEmail}>Change email</button>
            </>
          )}
        </div>
      </form>
    </section>
  )
}