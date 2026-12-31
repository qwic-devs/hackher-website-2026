import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import ProfileCard from '../components/ProfileCard.jsx'
import Creator, { loadDraft as loadCharacter } from './Creator.jsx'
import Static from './Static.jsx'
import { hoverSound, clickSound } from './sound.js'
import { emptyAnswers, getSubmission, loadDraft, MAX_RESUME_BYTES, profileUrl, saveDraft, submitApplication } from '../lib/applications.js'
import { getUser, signOut } from '../lib/auth.js'
import { event } from '../data/content.js'
import './apply.css'
import './creator.css'

const YEARS = ['1st year', '2nd year', '3rd year', '4th year', '5th year +', 'Graduate student', 'Recent graduate']

const DIETARY = [
  'Vegetarian',
  'Vegan',
  'Halal',
  'Kosher',
  'Gluten-free',
  'Dairy-free',
  'Nut allergy',
  'Other',
]

const TABS = ['About you', 'Resume', 'Questions']
// Which tab each field is on, so errors can open the right one.
const tabOf = (field) =>
  field === 'resume' ? 1
    : ['attendance','first_hackathon', 'why_hackher', 'project_story', 'agreed_to_conduct'].includes(field) ? 2
      : 0

const MAX_ANSWER = 2000

function validate(f, resume) {
  const e = {}
  if (!f.first_name.trim()) e.first_name = 'Enter your first name.'
  if (!f.last_name.trim()) e.last_name = 'Enter your last name.'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = 'Enter a valid email address.'
  const digits = f.phone.replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 15) e.phone = 'Enter a valid phone number.'
  if (!f.school.trim()) e.school = 'Enter your school.'
  if (!f.program.trim()) e.program = 'Enter your program.'
  if (!f.year_of_study) e.year_of_study = 'Choose your year of study.'
  if (f.dietary_restrictions.includes('Other') && !f.dietary_other.trim())
    e.dietary_other = 'Tell us about your dietary restriction.'
  if (!resume) e.resume = 'Upload your resume as a PDF.'
  if (profileUrl('github', f.github) === null) e.github = 'Enter your GitHub link or username, or leave this blank.'
  if (profileUrl('linkedin', f.linkedin) === null) e.linkedin = 'Enter your LinkedIn profile link, or leave this blank.'
  else if (resume.type !== 'application/pdf') e.resume = 'Your resume must be a PDF.'
  else if (resume.size > MAX_RESUME_BYTES) e.resume = 'Your resume must be 5 MB or smaller.'
  if (!f.attendance) e.attendance = 'Choose how you’ll attend.'
  if (f.first_hackathon === null) e.first_hackathon = 'Let us know if this is your first hackathon.'
  if (!f.why_hackher.trim()) e.why_hackher = 'Answer this question.'
  if (!f.project_story.trim()) e.project_story = 'Answer this question.'
  if (!f.agreed_to_conduct) e.agreed_to_conduct = 'You need to agree to the code of conduct.'
  return e
}

// Inline error under a field, linked to it with aria-describedby.
function FieldError({ id, error }) {
  if (!error) return null
  return (
    <p className="field-error" id={`${id}-error`}>
      {error}
    </p>
  )
}

function TextField({ id, label, error, hint, ...props }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      <input id={id} name={id} aria-invalid={!!error} aria-describedby={describedBy} {...props} />
      <FieldError id={id} error={error} />
    </div>
  )
}

export default function Apply() {
  const [form, setForm] = useState(emptyAnswers)
  const [resume, setResume] = useState(null)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('loading') // loading | error | choose | idle | submitting | done
  const [saveNote, setSaveNote] = useState('')
  const [submitError, setSubmitError] = useState('')
  const formRef = useRef(null)
  const [tab, setTab] = useState(0)
  const [customizing, setCustomizing] = useState(false)
  const [character, setCharacter] = useState(loadCharacter)
  const navigate = useNavigate()
  const { state } = useLocation()
  const [game] = useState(state?.game) // 'new' or 'saved', from the New Game page
  const unsaved = useRef(null) // answers that haven't reached the database yet

  // Log in first, then pick up where they left off.
  useEffect(() => {
    async function load() {
      const { data: user } = await getUser()
      if (!user) {
        navigate('/login', { replace: true, state: { game } })
        return
      }
      const [submission, draft] = await Promise.all([getSubmission(), loadDraft()])
      const problem = submission.error ?? draft.error
      if (problem) {
        setSubmitError(problem.message)
        setStatus('error')
        return
      }
      setForm({ ...emptyAnswers, email: user.email, ...draft.data?.answers })
      if (submission.data) setStatus('done')
      else if (game === 'new' && draft.data) setStatus('choose')
      else {
        if (game === 'saved' && !draft.data) setSaveNote('Nothing saved yet, so here’s a new application.')
        setStatus('idle')
      }
      navigate('/apply', { replace: true }) // so a refresh doesn't ask again
    }
    load()
  }, [game, navigate])

  // Save a second after they stop typing.
  useEffect(() => {
    if (!unsaved.current || status !== 'idle') return
    const timer = setTimeout(async () => {
      const saving = unsaved.current
      const { error } = await saveDraft(saving)
      if (!error && unsaved.current === saving) unsaved.current = null
      setSaveNote(error ? 'Not saved. Check your connection.' : 'Saved')
    }, 1000)
    return () => clearTimeout(timer)
  }, [form, status])

  // Going to another page saves what's left. Closing the tab can't, so warn them.
  useEffect(() => {
    const onClose = (e) => unsaved.current && e.preventDefault()
    window.addEventListener('beforeunload', onClose)
    return () => {
      window.removeEventListener('beforeunload', onClose)
      if (unsaved.current) saveDraft(unsaved.current)
    }
  }, [])

  async function startOver() {
    const fresh = { ...emptyAnswers, email: form.email }
    setStatus('loading')
    const { error } = await saveDraft(fresh)
    if (error) {
      setSubmitError(error.message)
      setStatus('error')
      return
    }
    setForm(fresh)
    setStatus('idle')
  }

  async function logOut() {
    if (unsaved.current) await saveDraft(unsaved.current)
    unsaved.current = null
    await signOut()
    navigate('/')
  }

  const openTab = (i) => { clickSound(); setTab(i) }
  const closeCreator = () => { setCharacter(loadCharacter()); setCustomizing(false) }

  // ESC closes the character screen, or goes back a page.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (customizing) closeCreator()
      else navigate('/apply-menu')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [customizing, navigate])

  const set = (name, value) => {
    const next = { ...form, [name]: value }
    unsaved.current = next
    setForm(next)
    setSaveNote('Saving…')
    if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest)
  }

  const onText = (e) => set(e.target.name, e.target.value)

  const toggleDietary = (option) => {
    const has = form.dietary_restrictions.includes(option)
    set('dietary_restrictions', has
      ? form.dietary_restrictions.filter((d) => d !== option)
      : [...form.dietary_restrictions, option])
  }

  const onResume = (e) => {
    setResume(e.target.files?.[0] ?? null)
    if (errors.resume) setErrors(({ resume: _, ...rest }) => rest)
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSubmitError('')

    const found = validate(form, resume)
    setErrors(found)
    if (Object.keys(found).length) {
      // Move focus to the first field with a problem.
      const first = Object.keys(found)[0]
      setTab(tabOf(first))
      setTimeout(() => formRef.current?.querySelector(`[name="${first}"]`)?.focus(), 0)
      return
    }

    setStatus('submitting')
    const { error } = await submitApplication(form, resume)
    if (error && error.code !== 'already_submitted') {
      setSubmitError(error.message)
      setStatus('idle')
      return
    }
    unsaved.current = null
    setStatus('done')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (status === 'loading' || status === 'error') {
    return (
      <section className="section container narrow apply-done window">
        {status === 'loading' ? <p className="lede" role="status">Loading…</p> : <p className="form-alert" role="alert">{submitError}</p>}
      </section>
    )
  }

  if (status === 'choose') {
    return (
      <section className="section container narrow apply-done window">
        <h1 className="page-title">You have a saved game</h1>
        <p className="lede">Starting over erases the answers you saved.</p>
        <button type="button" className="submit-btn" onClick={() => setStatus('idle')}>Continue</button>{' '}
        <button type="button" className="gradient-btn" onClick={startOver}>Start over</button>
      </section>
    )
  }

  if (status === 'done') {
    return (
      <section className="section container narrow apply-done window" aria-live="polite">
        <p className="mono gradient-text">Application received</p>
        <h1 className="page-title">Thanks{form.first_name && `, ${form.first_name.trim()}`}!</h1>
        <p className="lede">Your application is in. Here&rsquo;s what happens next:</p>
        <ul className="lede">
          <li>We&rsquo;ll email a decision to <strong>{form.email.trim().toLowerCase()}</strong> by February 5. Check your spam folder too.</li>
          <li>If you&rsquo;re accepted, confirm your spot by February 12.</li>
          <li>hackHer is {event.dates}, at Queen&rsquo;s and online.</li>
        </ul>
        <p className="lede">
          Follow <a href="https://www.instagram.com/queenswic/" target="_blank" rel="noreferrer">@queenswic</a> for updates.
          Questions? Email <a href="mailto:qwic_hackher@compsa.queensu.ca">qwic_hackher@compsa.queensu.ca</a>.
        </p>
        <p className="lede">Want to make your hacker character? It’s optional.</p>
        <Link to="/apply/create" className="gradient-btn">Customize character →</Link>
        <p><Link to="/">Skip and go home</Link></p>
        <button type="button" className="tab" onClick={logOut}>Log out</button>
      </section>
    )
  }

  const submitting = status === 'submitting'
  const errorCount = Object.keys(errors).length

  return (
    <section className="apply" aria-labelledby="apply-title">
      <header className="apply-hud">
        <h1 id="apply-title">HackHer 2027</h1>
        <nav>
          <Link to="/info#about" onMouseEnter={hoverSound} onClick={clickSound}>About</Link>
          <Link to="/info#sponsors" onMouseEnter={hoverSound} onClick={clickSound}>Sponsors</Link>
          <button type="button" className="tab" onClick={logOut}>Log out</button>
        </nav>
      </header>

      <div className="apply-grid">
        <ProfileCard character={character} form={form} showAvatar={!customizing} />

        <div>
          <div className="tabs">
            {TABS.map((label, i) => (
              <button key={label} type="button" className="tab" aria-pressed={tab === i} onClick={() => openTab(i)} onMouseEnter={hoverSound}>
                {label}
              </button>
            ))}
            <button type="button" className="tab" onClick={() => { clickSound(); setCustomizing(true) }} onMouseEnter={hoverSound}>
              Customize character
            </button>
          </div>

          <form ref={formRef} className="apply-form" onSubmit={onSubmit} noValidate>
            {errorCount > 0 && (
              <div className="form-alert" role="alert">
                {errorCount === 1 ? 'One field needs' : `${errorCount} fields need`} your attention.
              </div>
            )}

            <div className="panel" hidden={tab !== 0}>
        <fieldset className="card">
          <legend>About you</legend>
          <div className="grid-2">
            <TextField id="first_name" label={<>First name <span className="req">*</span></>} autoComplete="given-name" value={form.first_name} onChange={onText} error={errors.first_name} maxLength={100} />
            <TextField id="last_name" label={<>Last name <span className="req">*</span></>} autoComplete="family-name" value={form.last_name} onChange={onText} error={errors.last_name} maxLength={100} />
          </div>
          <div className="grid-2">
            <TextField id="email" type="email" label={<>Email <span className="req">*</span></>} autoComplete="email" value={form.email} onChange={onText} error={errors.email} />
            <TextField id="phone" type="tel" label={<>Phone number <span className="req">*</span></>} autoComplete="tel" value={form.phone} onChange={onText} error={errors.phone} placeholder="(613) 555-0123" />
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>School</legend>
          <TextField id="school" label={<>School <span className="req">*</span></>} value={form.school} onChange={onText} error={errors.school} placeholder="Queen's University" maxLength={200} />
          <div className="grid-2">
            <TextField id="program" label={<>Program <span className="req">*</span></>} value={form.program} onChange={onText} error={errors.program} placeholder="Computing" maxLength={200} />
            <div className="field">
              <label htmlFor="year_of_study">Year of study <span className="req">*</span></label>
              <select id="year_of_study" name="year_of_study" value={form.year_of_study} onChange={onText} aria-invalid={!!errors.year_of_study} aria-describedby={errors.year_of_study ? 'year_of_study-error' : undefined}>
                <option value="" disabled>Choose one</option>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
              <FieldError id="year_of_study" error={errors.year_of_study} />
            </div>
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>Dietary restrictions</legend>
          <p className="field-hint">Choose all that apply. Leave blank if none.</p>
          <div className="checks">
            {DIETARY.map((d) => (
              <label key={d} className="check">
                <input type="checkbox" name="dietary_restrictions" checked={form.dietary_restrictions.includes(d)} onChange={() => { clickSound(); toggleDietary(d) }} />
                <span>{d}</span>
              </label>
            ))}
          </div>
          {form.dietary_restrictions.includes('Other') && (
            <TextField id="dietary_other" label={<>Tell us more <span className="req">*</span></>} value={form.dietary_other} onChange={onText} error={errors.dietary_other} maxLength={500} />
          )}
        </fieldset>
        <fieldset className="card">
          <legend>Links (optional)</legend>
          <div className="grid-2">
            <TextField id="github" label="GitHub" value={form.github} onChange={onText} error={errors.github} placeholder="github.com/yourname" maxLength={200} autoCapitalize="none" spellCheck={false} />
            <TextField id="linkedin" label="LinkedIn" value={form.linkedin} onChange={onText} error={errors.linkedin} placeholder="linkedin.com/in/yourname" maxLength={200} autoCapitalize="none" spellCheck={false} />
          </div>
        </fieldset>
            </div>

            <div className="panel" hidden={tab !== 1}>
        <fieldset className="card">
          <legend>Resume</legend>
          <div className="field">
            <label htmlFor="resume">Resume (PDF, up to 5 MB) <span className="req">*</span></label>
            <p className="field-hint" id="resume-hint">We can’t save this one, so add it when you’re ready to submit.</p>
            <label className={`file-drop${errors.resume ? ' has-error' : ''}`}>
              <input id="resume" name="resume" type="file" accept="application/pdf,.pdf" onChange={onResume} aria-invalid={!!errors.resume} aria-describedby={['resume-hint', errors.resume && 'resume-error'].filter(Boolean).join(' ')} />
              <span className="file-drop-text">
                {resume ? <><strong>{resume.name}</strong> · {(resume.size / 1024 / 1024).toFixed(1)} MB</> : <>Choose a PDF</>}
              </span>
              <span className="file-drop-btn">{resume ? 'Change' : 'Browse'}</span>
            </label>
            <FieldError id="resume" error={errors.resume} />
          </div>
          <p className="field-hint">
            <strong>By submitting, you agree that we can share your resume, GitHub and LinkedIn with our sponsors for recruiting.</strong>{' '}
            Rather we didn’t? Email <a href="mailto:qwic_hackher@compsa.queensu.ca">qwic_hackher@compsa.queensu.ca</a>. It won’t affect your application.
          </p>
        </fieldset>

            </div>

            <div className="panel" hidden={tab !== 2}>
        <fieldset className="card">
          <legend>Application questions</legend>
          
          <div className="field" role="radiogroup" aria-labelledby="attendance-label" aria-describedby={errors.attendance ? 'attendance-error' : undefined}>
            <p className="label" id="attendance-label">How will you attend? <span className="req">*</span></p>
            <div className="radios">
              {[['in_person', 'In person, in Kingston'], ['online', 'Online']].map(([v, l]) => (
                <label key={v} className="check">
                  <input type="radio" name="attendance" value={v} checked={form.attendance === v} onChange={onText} />
                  <span>{l}</span>
                </label>
              ))}
            </div>
            <FieldError id="attendance" error={errors.attendance} />
          </div>
          
          <div className="field" role="radiogroup" aria-labelledby="first_hackathon-label" aria-describedby={errors.first_hackathon ? 'first_hackathon-error' : undefined}>
            <p className="label" id="first_hackathon-label">Is this your first hackathon? <span className="req">*</span></p>
            <div className="radios">
              {[[true, 'Yes'], [false, 'No']].map(([v, l]) => (
                <label key={l} className="check">
                  <input type="radio" name="first_hackathon" checked={form.first_hackathon === v} onChange={() => set('first_hackathon', v)} />
                  <span>{l}</span>
                </label>
              ))}
            </div>
            <FieldError id="first_hackathon" error={errors.first_hackathon} />
          </div>

          {[
            ['why_hackher', 'Why do you want to attend HackHer?'],
            ['project_story', 'Tell us about something you’d love to build.'],
          ].map(([name, label]) => (
            <div className="field" key={name}>
              <label htmlFor={name}>{label} <span className="req">*</span></label>
              <textarea id={name} name={name} rows={5} maxLength={MAX_ANSWER} value={form[name]} onChange={onText} aria-invalid={!!errors[name]} aria-describedby={`${name}-count${errors[name] ? ` ${name}-error` : ''}`} />
              <p className="char-count" id={`${name}-count`}>{form[name].length} / {MAX_ANSWER}</p>
              <FieldError id={name} error={errors[name]} />
            </div>
          ))}
        </fieldset>

        <fieldset className="card">
          <legend>Almost done</legend>
          <div className="field">
            <label className="check">
              <input type="checkbox" name="agreed_to_conduct" checked={form.agreed_to_conduct} onChange={(e) => set('agreed_to_conduct', e.target.checked)} aria-invalid={!!errors.agreed_to_conduct} aria-describedby={errors.agreed_to_conduct ? 'agreed_to_conduct-error' : undefined} />
              <span>I agree to follow the <a href="/code-of-conduct" target="_blank" rel="noreferrer">hackHer code of conduct</a>. <span className="req">*</span></span>
            </label>
            <FieldError id="agreed_to_conduct" error={errors.agreed_to_conduct} />
          </div>
        </fieldset>

        {submitError && <div className="form-alert" role="alert">{submitError}</div>}

        <button type="submit" className="submit-btn" disabled={submitting} onMouseEnter={hoverSound} onClick={clickSound}>
          {submitting ? 'Submitting…' : 'Submit application'}
        </button>
            </div>

            <p className="char-count" role="status">{saveNote}</p>

            <div className="step-buttons">
              {tab > 0 && <button type="button" className="tab" onClick={() => openTab(tab - 1)}>◀ Previous</button>}
              {tab < 2 && <button type="button" className="tab next" onClick={() => openTab(tab + 1)}>Next ▶</button>}
            </div>
          </form>
        </div>
      </div>

      <Link to="/apply-menu" className="apply-back" onClick={clickSound}>ESC ← Back</Link>
      {/* Placed directly on the page body so it covers the whole screen. */}
      {customizing && createPortal(
        <div className="creator-overlay">
          <Creator onClose={closeCreator} />
          <Static />
        </div>,
        document.body,
      )}
      <Static />
    </section>
  )
}