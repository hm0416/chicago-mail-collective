// Scheduled once a week by Netlify: saves a copy of every piece of site text edited in Edit mode
// (the Supabase `content` table) to the private `backups` folder in Supabase storage, as
// content-YYYY-MM-DD.json. Keeps the newest 26 copies (about six months) and deletes older ones.
// To restore: download a file from Supabase → Storage → backups, and put back the text you need.
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://jytninegbyjqglowlfai.supabase.co').trim().replace(/\/+$/, '')
const KEEP = 26

export default async () => {
  const key = process.env.SUPABASE_SERVICE_KEY
  const headers = { apikey: key, Authorization: `Bearer ${key}` }
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/content?select=key,value&order=key`, { headers })
    if (!r.ok) throw new Error(`reading content: ${r.status} ${await r.text()}`)
    const rows = await r.json()
    const name = `content-${new Date().toISOString().slice(0, 10)}.json`
    const body = JSON.stringify({ saved_at: new Date().toISOString(), count: rows.length, content: rows }, null, 2)
    const up = await fetch(`${SUPABASE_URL}/storage/v1/object/backups/${name}`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json', 'x-upsert': 'true' },
      body,
    })
    if (!up.ok) throw new Error(`saving ${name}: ${up.status} ${await up.text()}`)
    console.log('backup saved', name, rows.length, 'entries')

    // Tidy up: delete everything older than the newest KEEP backups.
    const list = await fetch(`${SUPABASE_URL}/storage/v1/object/list/backups`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix: '', limit: 1000, sortBy: { column: 'name', order: 'desc' } }),
    })
    if (list.ok) {
      const old = (await list.json()).map((f) => f.name).filter((n) => /^content-\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort().reverse().slice(KEEP)
      if (old.length) {
        await fetch(`${SUPABASE_URL}/storage/v1/object/backups`, {
          method: 'DELETE',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefixes: old }),
        })
        console.log('deleted old backups', old)
      }
    }
  } catch (err) {
    console.error('backup failed', SUPABASE_URL, err.cause || err)
  }
  return new Response('ok')
}

export const config = { schedule: '@weekly' }
