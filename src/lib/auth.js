import * as fake from './fake.js'
import { fail, ok, unknownError } from './result.js'
import { supabase } from './supabase.js'

// How long to wait before "Send again" works.
export const RESEND_SECONDS = 60
export const MIN_PASSWORD = 8

const clean = (email) => email.trim().toLowerCase()
const isEmail = (email) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
const badEmail = () => fail('invalid_email', 'Enter a valid email address.')

// Supabase can't store passwords longer than 72 bytes.
function checkPassword(password) {
  if (password.length < MIN_PASSWORD) return fail('weak_password', `Use at least ${MIN_PASSWORD} characters for your password.`)
  if (new TextEncoder().encode(password).length > 72) return fail('weak_password', 'That password is too long. Use 72 characters or fewer.')
  return null
}

function authError(error) {
  switch (error.code) {
    case 'email_address_invalid':
    case 'validation_failed':
      return badEmail()
    case 'weak_password':
      return fail('weak_password', 'That password is too easy to guess. Try a longer one.')
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return fail('too_soon', 'Too many tries. Wait a minute, then try again.')
    case 'email_address_not_authorized':
      return fail('not_allowed', 'We can’t send codes to this address yet.')
    default:
      return unknownError(error)
  }
}

// Creates an account and emails a code. Finish with verifyCode.
// Errors: invalid_email, weak_password, already_registered, too_soon, not_allowed
export async function signUp(email, password) {
  const address = clean(email)
  if (!isEmail(address)) return badEmail()
  const weak = checkPassword(password)
  if (weak) return weak
  if (!supabase) return fake.signUp(address, password)

  const { data, error } = await supabase.auth.signUp({ email: address, password })
  // Supabase hides "already registered" by returning a user with no identities.
  if (error?.code === 'user_already_exists' || data?.user?.identities?.length === 0) {
    return fail('already_registered', 'You already have an account. Log in instead.')
  }
  return error ? authError(error) : ok()
}

// data: { id, email }
// Errors: wrong_login, not_verified, too_soon
export async function logIn(email, password) {
  const address = clean(email)
  if (!isEmail(address)) return badEmail()
  if (!password) return fail('wrong_login', 'Enter your password.')
  if (!supabase) return fake.logIn(address, password)

  const { data, error } = await supabase.auth.signInWithPassword({ email: address, password })
  if (!error) return ok({ id: data.user.id, email: data.user.email })
  if (error.code === 'invalid_credentials') return fail('wrong_login', 'Wrong email or password.')
  if (error.code === 'email_not_confirmed') return fail('not_verified', 'Verify your email to finish making your account.')
  return authError(error)
}

// Emails another sign-up code.
// Errors: too_soon, not_allowed
export async function resendCode(email) {
  if (!supabase) return fake.sendCode(clean(email))
  const { error } = await supabase.auth.resend({ type: 'signup', email: clean(email) })
  return error ? authError(error) : ok()
}

// Emails a code for choosing a new password. Finish with verifyCode.
// Succeeds even if there's no account, so nobody can check who has applied.
// Errors: invalid_email, too_soon, not_allowed
export async function sendReset(email) {
  const address = clean(email)
  if (!isEmail(address)) return badEmail()
  if (!supabase) return fake.sendCode(address)
  const { error } = await supabase.auth.resetPasswordForEmail(address)
  return error ? authError(error) : ok()
}

// Checks the code, logs in, and saves the password. type: 'signup' or 'recovery'
// data: { id, email }
// Errors: wrong_code, weak_password, too_soon
export async function verifyCode(email, code, password, type) {
  const address = clean(email)
  const weak = checkPassword(password)
  if (weak) return weak
  if (!supabase) return fake.verifyCode(address, code, password)

  // A code only works once. If it worked but the password was refused, skip to the password.
  let { data: user } = await getUser()
  if (user?.email !== address) {
    const { data, error } = await supabase.auth.verifyOtp({ email: address, token: code.trim(), type: type === 'recovery' ? 'recovery' : 'email' })
    if (error?.code === 'otp_expired' || error?.code === 'validation_failed') {
      return fail('wrong_code', 'That code is wrong or has expired. Check it, or send a new one.')
    }
    if (error) return authError(error)
    user = { id: data.user.id, email: data.user.email }
  }

  // Needed for sign-ups too: if someone signs up twice before verifying,
  // Supabase keeps the first password, which might not even be theirs.
  const { error } = await supabase.auth.updateUser({ password })
  if (error && error.code !== 'same_password') return authError(error)
  return ok(user)
}

// data: { id, email }, or null if nobody is logged in
export async function getUser() {
  if (!supabase) return fake.getUser()
  const { data, error } = await supabase.auth.getSession()
  if (error) return unknownError(error)
  const user = data.session?.user
  return ok(user ? { id: user.id, email: user.email } : null)
}

export async function signOut() {
  if (!supabase) return fake.signOut()
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  return error ? unknownError(error) : ok()
}