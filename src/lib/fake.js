// A pretend backend, for working on screens without Supabase. It runs when
// there's no .env.local, keeps everything in this browser and sends no email.
//
//   123456             logs you in
//   any other code     is wrong
//
// Start over: localStorage.removeItem('hackher-fake-backend') in the console.

import { fail, ok } from './result.js'

// On under `npm run dev`, or in a build with VITE_FAKE_BACKEND=true (for a
// preview link). Off on the live site, so nobody can log in with a fake code
// or submit an application that goes nowhere.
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
const clean = (email) => email.trim().toLowerCase()

export async function sendCode(email) {
  if (!enabled) return notReady()
  await wait()
  const address = clean(email)
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) return fail('invalid_email', 'Enter a valid email address.')
  const { sent } = read()
  if (sent?.email === address && Date.now() - sent.at < 60_000) {
    return fail('too_soon', 'Too many codes requested. Wait a minute, then try again.')
  }
  write({ sent: { email: address, at: Date.now() } })
  return ok()
}

export async function verifyCode(email, code) {
  if (!enabled) return notReady()
  await wait()
  if (code.trim() !== '123456' || read().sent?.email !== clean(email)) {
    return fail('wrong_code', 'That code is wrong or has expired. Check it, or send a new one.')
  }
  const user = { id: `fake-${clean(email)}`, email: clean(email) }
  write({ user, sent: null })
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