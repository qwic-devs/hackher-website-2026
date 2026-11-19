import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// null when env vars are missing, so the site still renders locally without
// Supabase; the form shows a clear error instead of crashing.
export const supabase = url && anonKey ? createClient(url, anonKey) : null
