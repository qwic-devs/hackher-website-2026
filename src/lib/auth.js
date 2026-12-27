// Login by emailed code, using Supabase.
//
// Without a .env.local, `npm run dev` uses the pretend version in fake.js
// instead, where the code is always 123456.
//
// Every function returns { data, error }. See result.js.

import * as fake from './fake.js'
import { fail, ok, unknownError } from './result.js'
import { supabase } from './supabase.js'

// How long to wait before "Send again" works.
export const RESEND_SECONDS = 60

const clean = (email) => email.trim().toLowerCase()

// Also creates the account the first time someone logs in.
// Errors: invalid_email, too_soon, not_allowed
export async function sendCode(email) {
  if (!supabase) return fake.sendCode(email)
  const address = clean(email)
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) return fail('invalid_email', 'Enter a valid email address.')

  const { error } = await supabase.auth.signInWithOtp({ email: address })
  if (!error) return ok()
  switch (error.code) {
    case 'email_address_invalid':
    case 'validation_failed':
      return fail('invalid_email', 'Enter a valid email address.')
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return fail('too_soon', 'Too many codes requested. Wait a minute, then try again.')
    case 'email_address_not_authorized':
      // Supabase's built-in email only reaches people on the project's team.
      return fail('not_allowed', 'We can’t send codes to this address yet.')
    default:
      return unknownError(error)
  }
}

// data: { id, email }
// Errors: wrong_code (Supabase doesn't say whether it was wrong or expired), too_soon
export async function verifyCode(email, code) {
  if (!supabase) return fake.verifyCode(email, code)
  const { data, error } = await supabase.auth.verifyOtp({ email: clean(email), token: code.trim(), type: 'email' })
  if (!error) return ok({ id: data.user.id, email: data.user.email })
  if (error.code === 'otp_expired' || error.code === 'validation_failed') {
    return fail('wrong_code', 'That code is wrong or has expired. Check it, or send a new one.')
  }
  if (error.code === 'over_request_rate_limit') return fail('too_soon', 'Too many tries. Wait a minute, then try again.')
  return unknownError(error)
}

// data: { id, email }, or null if nobody is logged in
export async function getUser() {
  if (!supabase) return fake.getUser()
  const { data, error } = await supabase.auth.getSession()
  if (error) return unknownError(error)
  const user = data.session?.user
  return ok(user ? { id: user.id, email: user.email } : null)
}

// Logs out on this device only.
export async function signOut() {
  if (!supabase) return fake.signOut()
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  return error ? unknownError(error) : ok()
}
