import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EMAIL, PORTAL_URL } from '../config.js'
import { T, useText } from '../content.jsx'

// US only: states plus DC.
const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ')
const TIER_NOTES = {
  5: 'Helps cover printing and postage.',
  10: 'Our standard price: covers your issue and supports the artists in it.',
  15: 'Pays it forward, so we can keep the $5 tier open for others.',
}

const empty = { first: '', last: '', email: '', a1: '', a2: '', city: '', st: '', zip: '' }

// The subscriber fills in their info, then pays on Stripe's secure checkout page.
// They are only subscribed once Stripe confirms the payment (see netlify/functions/stripe-webhook.js).
export default function Subscribe() {
  const [f, setF] = useState(empty)
  const [amount, setAmount] = useState(10)
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState(false)
  const issueNo = useText('banner.issue', '3')
  const shipDate = useText('banner.date', 'January 2027')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const address = [f.a1, f.a2].filter(Boolean).join(', ') + `, ${f.city}, ${f.st} ${f.zip}`

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setFail(false)
    try {
      const r = await fetch('/.netlify/functions/create-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, address, amount }) })
      const { url } = await r.json()
      if (!r.ok || !url) throw new Error('checkout')
      window.location.href = url
    } catch { setFail(true); setBusy(false) }
  }

  const stateField = (
    <label className="field" style={{ flex: '1 1 90px' }}>State
      <select value={f.st} onChange={set('st')} required autoComplete="address-level1">
        <option value="">—</option>
        {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select></label>
  )

  const field = (k, label, props = {}) => (
    <label className="field" style={props.style}>{label}
      <input value={f[k]} onChange={set(k)} required={!props.optional} {...props.input} /></label>
  )

  return (
    <section className="page">
      <T as="h2" k="subscribe.title">Subscribe</T>
      <div className="subscribe">
        <div className="card form-card">
          <form className="stack" onSubmit={submit}>
            <div className="row">
              {field('first', 'First name', { input: { autoComplete: 'given-name' }, style: { flex: '1 1 200px' } })}
              {field('last', 'Last name', { input: { autoComplete: 'family-name' }, style: { flex: '1 1 200px' } })}
            </div>
            {field('email', 'Email', { input: { type: 'email', autoComplete: 'email' } })}
            <fieldset className="stack">
              <legend>Mailing address <span className="small">(US addresses only)</span></legend>
              {field('a1', 'Address line 1', { input: { autoComplete: 'address-line1' } })}
              {field('a2', 'Address line 2 (apt, suite, unit; optional)', { optional: true, input: { autoComplete: 'address-line2' } })}
              <div className="row">
                {field('city', 'City', { input: { autoComplete: 'address-level2' }, style: { flex: '2 1 200px' } })}
                {stateField}
                {field('zip', 'ZIP code', { input: { inputMode: 'numeric', autoComplete: 'postal-code', pattern: '\\d{5}(-\\d{4})?', title: '5-digit ZIP code' }, style: { flex: '1 1 120px' } })}
              </div>
            </fieldset>
            <fieldset className="stack">
              <legend>Choose your price per issue (sliding scale)</legend>
              <div className="tiers">
                {[5, 10, 15].map((n) => (
                  <label key={n} className={'tier' + (amount === n ? ' on' : '')}>
                    <input type="radio" name="amount" value={n} checked={amount === n} onChange={() => setAmount(n)} />${n}
                  </label>
                ))}
              </div>
              <T as="p" k={`subscribe.tier${amount}`} className="tier-note">{TIER_NOTES[amount]}</T>
              <T as="p" k="subscribe.tiernote" className="small" style={{ margin: 0 }}>Every tier gets the same printed issue. Pick what feels comfortable: the sliding scale helps make art more accessible and supports young artists.</T>
            </fieldset>
            <div className="note"><strong>${amount} today, then ${amount} every other month</strong><br />Your first issue is Issue {issueNo}, shipping {shipDate}. You’ll pay securely by card on the next screen, powered by Stripe, and you can cancel anytime.</div>
            {fail && <p role="alert" className="error">Something went wrong starting checkout. Please try again or email {EMAIL}.</p>}
            <button className="btn pink-btn" disabled={busy}>{busy ? 'One moment…' : 'Continue to secure payment'}</button>
          </form>
        </div>
        <div className="price"><p className="big">${amount}</p><p><T as="strong" k="subscribe.price1">per issue, every other month</T></p><T as="p" k="subscribe.price2">Custom printed. Mailed to you anywhere in the US.</T><p className="ship-note">Next up: Issue {issueNo}, ships {shipDate}</p></div>
      </div>

      <p className="faq-link"><T k="subscribe.faqlink">Questions about billing, shipping or cancelling?</T> <Link to="/faq">Read the FAQ →</Link></p>
    </section>
  )
}
