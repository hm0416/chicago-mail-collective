// Scheduled once a day by Netlify: one tiny read so the free Supabase project
// never goes a week without activity (Supabase pauses idle free projects).
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://jytninegbyjqglowlfai.supabase.co').trim().replace(/\/+$/, '')
// Same public anon key the browser uses (see src/supabase.js); row-level security protects data.
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp5dG5pbmVnYnlqcWdsb3dsZmFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI1NTE0NDIsImV4cCI6MjEwODEyNzQ0Mn0.heb8ZWJNsCsfakOdErofa4bk_Nu8quYdOFNZAiguvjg'

export default async () => {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/content?select=key&limit=1`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
    })
    console.log('keep-awake', r.status)
  } catch (err) {
    // Usually means the project is already paused: restore it in the Supabase dashboard.
    console.error('keep-awake failed', SUPABASE_URL, err.cause || err)
  }
  return new Response('ok')
}

export const config = { schedule: '@daily' }
