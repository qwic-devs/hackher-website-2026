import { fail, ok } from './result.js'

// Pretend backend for when there's no .env.local. The code is always 123456.
// Passwords are saved as plain text in your browser, so don't use a real one.
// Must stay off on the live site, or applications would go nowhere.
const enabled = import.meta.env.DEV || import.meta.env.VITE_FAKE_BACKEND === 'true'
const notReady = () => fail('not_ready', 'Applications aren’t open yet.')

const KEY = 'hackher-fake-backend'
let memory = {} // used if the browser blocks localStorage

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    return memory
  }
}

function write(changes) {
  memory = { ...read(), ...changes }
  try {
    localStorage.setItem(KEY, JSON.stringify(memory))
  } catch {
    // Keeps working until the page is refreshed.
  }
}

// Long enough to see loading states.
const wait = () => new Promise((resolve) => setTimeout(resolve, 600))

export async function sendCode(email) {
  if (!enabled) return notReady()
  await wait()
  const { sent } = read()
  if (sent?.email === email && Date.now() - sent.at < 60_000) {
    return fail('too_soon', 'Too many tries. Wait a minute, then try again.')
  }
  write({ sent: { email, at: Date.now() } })
  return ok()
}

export async function signUp(email, password) {
  if (!enabled) return notReady()
  const { accounts = {} } = read()
  if (accounts[email]?.verified) {
    await wait()
    return fail('already_registered', 'You already have an account. Log in instead.')
  }
  const result = await sendCode(email)
  // Like Supabase, a second sign-up keeps the first password.
  if (!result.error && !accounts[email]) write({ accounts: { ...accounts, [email]: { password, verified: false } } })
  return result
}

export async function logIn(email, password) {
  if (!enabled) return notReady()
  await wait()
  const account = read().accounts?.[email]
  if (!account || account.password !== password) return fail('wrong_login', 'Wrong email or password.')
  if (!account.verified) return fail('not_verified', 'Verify your email to finish making your account.')
  const user = { id: `fake-${email}`, email }
  write({ user })
  return ok(user)
}

export async function verifyCode(email, code, password) {
  if (!enabled) return notReady()
  await wait()
  const { sent, accounts = {} } = read()
  if (code.trim() !== '123456' || sent?.email !== email || !accounts[email]) {
    return fail('wrong_code', 'That code is wrong or has expired. Check it, or send a new one.')
  }
  const user = { id: `fake-${email}`, email }
  write({ user, sent: null, accounts: { ...accounts, [email]: { password, verified: true } } })
  return ok(user)
}

export async function getUser() {
  return ok((enabled && read().user) || null)
}

export async function signOut() {
  if (enabled) write({ user: null })
  return ok()
}

// Runs `action` with the logged-in student's record.
async function asUser(action) {
  if (!enabled) return notReady()
  await wait()
  const { user, records = {} } = read()
  if (!user) return fail('not_logged_in', 'Log in to continue.')
  const save = (record) => write({ records: { ...records, [user.id]: record } })
  return action(records[user.id] ?? {}, save)
}

const alreadySubmitted = () => fail('already_submitted', 'You’ve already submitted an application.')

export const loadDraft = () => asUser((record) => ok(record.draft ?? null))

export const saveDraft = (answers) =>
  asUser((record, save) => {
    if (record.submitted_at) return alreadySubmitted()
    const draft = { answers, saved_at: new Date().toISOString() }
    save({ draft })
    return ok(draft)
  })

export const submitApplication = () =>
  asUser((record, save) => {
    if (record.submitted_at) return alreadySubmitted()
    const submitted_at = new Date().toISOString()
    save({ submitted_at })
    return ok({ submitted_at })
  })

export const getSubmission = () =>
  asUser((record) => ok(record.submitted_at ? { submitted_at: record.submitted_at } : null))