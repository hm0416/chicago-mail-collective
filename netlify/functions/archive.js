// Server-side paywall check: only returns the issue PDF links if the code is right.
// Admin-uploaded PDFs live in a private Supabase bucket; we hand out short-lived signed links.
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://jytninegbyjqglowlfai.supabase.co').trim().replace(/\/+$/, '')

async function signedLink(id) {
  const key = process.env.SUPABASE_SERVICE_KEY
  if (!key) return ''
  try {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/issues/issue-${id}.pdf`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: 3600 }),
  })
  if (!r.ok) return ''
  const { signedURL } = await r.json()
  return signedURL ? `${SUPABASE_URL}/storage/v1${signedURL}` : ''
  } catch (err) {
    // A Supabase outage or a bad SUPABASE_URL must not lock out subscribers.
    console.error('signedLink failed', SUPABASE_URL, err.cause || err)
    return ''
  }
}

// Issue numbers that have a PDF uploaded (files are named issue-<n>.pdf).
async function uploadedIssueIds() {
  const key = process.env.SUPABASE_SERVICE_KEY
  if (!key) return []
  try {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/list/issues`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix: '', limit: 1000 }),
    })
    if (!r.ok) return []
    const files = await r.json()
    return files.map((f) => /^issue-(\d+)\.pdf$/.exec(f.name)?.[1]).filter(Boolean).map(Number)
  } catch (err) {
    console.error('listing PDFs failed', SUPABASE_URL, err.cause || err)
    return []
  }
}

// Valid Supabase login token means an invited admin (sign-ups are disabled).
async function isAdmin(token) {
  const key = process.env.SUPABASE_SERVICE_KEY
  if (!token || !key) return false
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: `Bearer ${token}`, apikey: key } })
    return r.ok
  } catch (err) {
    console.error('isAdmin failed', SUPABASE_URL, err.cause || err)
    return false
  }
}

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  let code = ''
  let token = ''
  try { ({ code = '', token = '' } = await req.json()) } catch {}
  // Forgiving match: ignore case and stray spaces in either the typed or the saved code.
  const norm = (s) => String(s).trim().toLowerCase()
  const secret = norm(process.env.SUBSCRIBER_CODE || '')
  if (!(await isAdmin(token)) && (!secret || norm(code) !== secret)) {
    return Response.json({ error: 'invalid' }, { status: 401 })
  }
  // Every uploaded PDF gets a short-lived link; ISSUE_<n>_PDF settings are the fallback for issues 1 and 2.
  const ids = [...new Set([1, 2, ...(await uploadedIssueIds())])]
  const links = await Promise.all(ids.map(signedLink))
  const pdfs = Object.fromEntries(ids.map((id, n) => [id, links[n] || process.env[`ISSUE_${id}_PDF`] || '']))
  return Response.json({ pdfs })
}
