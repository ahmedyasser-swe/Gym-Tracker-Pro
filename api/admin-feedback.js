import { createClient } from '@supabase/supabase-js'

// Reads the feedback rows for Ahmed's own admin page. It runs on the server and
// holds the service key, so the browser never sees either the key or anyone
// else's row. Anything that is not a request carrying his own signed-in token
// gets the same 404 a missing page gets: there is no "not authorised" answer to
// probe for.
const SUPABASE_URL = 'https://mwsirdtvihdpxzydldie.supabase.co'
const ADMIN_USER_ID = '17ed095d-8d0f-4171-962e-5e336035f6de'

function notFound(res) {
  res.status(404).json({ error: 'Not found' })
}

export default async function handler(req, res) {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) {
    // Without the key there is nothing to serve, and a stranger learns nothing.
    notFound(res)
    return
  }

  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) {
    notFound(res)
    return
  }

  const admin = createClient(SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: userData, error: userError } = await admin.auth.getUser(token)
  if (userError || !userData?.user || userData.user.id !== ADMIN_USER_ID) {
    notFound(res)
    return
  }

  const { data: rows, error } = await admin
    .from('feedback')
    .select('id, user_id, rating, message, created_at')
    .order('created_at', { ascending: false })
    .limit(500)

  if (error) {
    res.status(500).json({ error: 'Could not read feedback' })
    return
  }

  // Who wrote in, from the auth users themselves.
  const ids = [...new Set(rows.map((row) => row.user_id))]
  const people = {}
  await Promise.all(
    ids.map(async (id) => {
      const { data } = await admin.auth.admin.getUserById(id)
      if (data?.user) {
        people[id] = {
          email: data.user.email || '',
          name: (data.user.user_metadata && data.user.user_metadata.full_name) || '',
        }
      }
    })
  )

  const rated = rows.filter((row) => typeof row.rating === 'number')
  const average = rated.length ? rated.reduce((sum, row) => sum + row.rating, 0) / rated.length : null

  res.setHeader('Cache-Control', 'no-store')
  res.status(200).json({
    count: rows.length,
    ratedCount: rated.length,
    average,
    entries: rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      message: row.message,
      createdAt: row.created_at,
      userId: row.user_id,
      name: people[row.user_id]?.name || '',
      email: people[row.user_id]?.email || '',
    })),
  })
}
