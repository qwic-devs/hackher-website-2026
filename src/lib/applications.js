// Saving and submitting applications, using Supabase. The database rules in
// supabase/schema.sql make sure students can only reach their own.
//
// Every function returns { data, error }. See result.js.
// All of them can return the error not_logged_in.

import { getUser } from './auth.js'
import * as fake from './fake.js'
import { fail, ok, unknownError } from './result.js'
import { supabase } from './supabase.js'

export const MAX_RESUME_BYTES = 5 * 1024 * 1024

// The answers object, with its starting values. Keep these names: they match
// the columns in supabase/schema.sql. A draft can have any of them unfinished.
export const emptyAnswers = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  school: '',
  program: '',
  year_of_study: '',
  dietary_restrictions: [],
  dietary_other: '',
  first_hackathon: null, // true or false once answered
  why_hackher: '',
  project_story: '',
  agreed_to_conduct: false,
  agreed_to_share: false, // optional: share my resume with sponsors
}

const notLoggedIn = () => fail('not_logged_in', 'Log in to continue.')
const alreadySubmitted = () => fail('already_submitted', 'You’ve already submitted an application.')

// data: { answers, saved_at }, or null if there's no saved game
export async function loadDraft() {
  if (!supabase) return fake.loadDraft()
  const { data: user } = await getUser()
  if (!user) return notLoggedIn()
  const { data, error } = await supabase.from('drafts').select('answers, saved_at').maybeSingle()
  return error ? unknownError(error) : ok(data)
}

// Pass the whole answers object each time. The resume can't be saved in a draft.
// data: { answers, saved_at }
// Errors: already_submitted
export async function saveDraft(answers) {
  if (!supabase) return fake.saveDraft(answers)
  const { data: user } = await getUser()
  if (!user) return notLoggedIn()
  const { data, error } = await supabase
    .from('drafts')
    .upsert({ user_id: user.id, answers, saved_at: new Date().toISOString() })
    .select('answers, saved_at')
    .single()
  if (!error) return ok(data)
  // The database refuses new drafts from someone who has already submitted.
  const { data: submission } = await getSubmission()
  return submission ? alreadySubmitted() : unknownError(error)
}

// `resume` is the File from the file input. Check required answers in the form
// first. Submitting deletes the draft.
// data: { submitted_at }
// Errors: already_submitted, invalid_resume, upload_failed, conduct_required, invalid_answers
export async function submitApplication(answers, resume) {
  if (resume?.type !== 'application/pdf') return fail('invalid_resume', 'Upload your resume as a PDF.')
  if (resume.size > MAX_RESUME_BYTES) return fail('invalid_resume', 'Your resume must be 5 MB or smaller.')
  if (!answers.agreed_to_conduct) return fail('conduct_required', 'You need to agree to the code of conduct.')
  if (!supabase) return fake.submitApplication()

  const { data: user } = await getUser()
  if (!user) return notLoggedIn()
  const existing = await getSubmission()
  if (existing.error) return existing
  if (existing.data) return alreadySubmitted()

  const resume_path = `${user.id}/resume.pdf`
  const upload = await supabase.storage
    .from('resumes')
    .upload(resume_path, resume, { contentType: 'application/pdf', upsert: true })
  if (upload.error) {
    console.error(upload.error)
    return fail('upload_failed', 'We couldn’t upload your resume. Please try again.')
  }

  // Only send the answers we know about, with stray spaces removed.
  const row = { user_id: user.id, resume_path }
  for (const key of Object.keys(emptyAnswers)) {
    const value = answers[key] ?? emptyAnswers[key]
    row[key] = typeof value === 'string' ? value.trim() : value
  }
  if (!row.dietary_restrictions.includes('Other')) row.dietary_other = ''

  const { data, error } = await supabase.from('applications').insert(row).select('submitted_at').single()
  if (error?.code === '23505') return alreadySubmitted() // unique: one per student
  if (error?.code === '23514' || error?.code === '23502') {
    console.error(error)
    return fail('invalid_answers', 'Some answers are missing or too long. Check the form and try again.')
  }
  if (error) return unknownError(error)

  await supabase.from('drafts').delete().eq('user_id', user.id)
  return ok(data)
}

// data: { submitted_at }, or null if they haven't submitted
export async function getSubmission() {
  if (!supabase) return fake.getSubmission()
  const { data: user } = await getUser()
  if (!user) return notLoggedIn()
  const { data, error } = await supabase.from('applications').select('submitted_at').maybeSingle()
  return error ? unknownError(error) : ok(data)
}