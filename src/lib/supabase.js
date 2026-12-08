import { createClient } from '@supabase/supabase-js'

// The project URL and the publishable (anon) key are read at build time from
// Vite env vars. They are safe to ship to the browser; the service key must
// never be used here.
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY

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
