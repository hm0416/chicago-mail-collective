import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EMAIL, PORTAL_URL } from '../config.js'
import { useArchive } from '../auth.jsx'
import { T, useText } from '../content.jsx'

export default function SubscribeSuccess() {
  const [params] = useSearchParams()
  const sessionId = params.get('session_id')
  const { unlock } = useArchive()
  const [code, setCode] = useState(null)
  const [failed, setFailed] = useState(false)
  const issueNo = useText('banner.issue', '3')
  const shipDate = useText('banner.date', 'January 2027')

  // Stripe sends the buyer back with their checkout id; the server checks it was paid before giving the code.
  useEffect(() => {
    if (!sessionId) { setFailed(true); return }
    fetch('/.netlify/functions/welcome', { method: 'POST', body: JSON.stringify({ sessionId }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ code }) => { if (!code) throw new Error(); setCode(code); unlock(code) })
      .catch(() => setFailed(true))
  }, [sessionId])

  return (
    <section className="page narrow">
      <T as="h2" k="success.title">Thank you!</T>
      <div className="stack">
        <div className="card">
          <T as="p" k="success.body">Your payment went through, and you’re now a subscriber of the Chicago Mail Collective. Stripe will email your receipt.</T>
          <p style={{ marginTop: 12 }}><strong>Your first issue:</strong> Issue {issueNo}, shipping {shipDate}, mailed to the address you gave us.</p>
        </div>
        <div className="card dark">
          <T as="h3" k="success.code.title">Your archive code</T>
          {code ? (
            <>
              <p className="code-reveal">{code}</p>
              <T as="p" k="success.code.body">Save this code: it unlocks every past issue on the Past Issues page. We’ve already unlocked it on this device.</T>
              <Link className="btn yellow" to="/issues">Read past issues →</Link>
            </>
          ) : failed ? (
            <p>We couldn’t load your code here. Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and we’ll send it to you.</p>
          ) : (
            <p>Loading your code…</p>
          )}
        </div>
        <p className="small">Need to change your card or cancel? <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer">Manage your subscription</a> (Stripe emails you a sign-in link). · <Link to="/">← Back home</Link></p>
      </div>
    </section>
  )
}
