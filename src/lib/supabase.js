import { createClient } from '@supabase/supabase-js'

// Project settings. Both values are public by design: the URL is the project
// address and the publishable key is the one every browser needs to talk to it.
// They are committed so a plain build works with no setup. The VITE_ variables
// still win when they are present, so a different project can be pointed at
// without touching this file.
const FALLBACK_SUPABASE_URL = 'https://mwsirdtvihdpxzydldie.supabase.co'
const FALLBACK_SUPABASE_KEY = 'sb_publishable_R9NmkK4e76DoV39MVsxkxA_EMGIHPJN'

const url = import.meta.env.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_KEY

export const supabaseConfigured = Boolean(url && publishableKey)

export const supabase = supabaseConfigured
  ? createClient(url, publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
