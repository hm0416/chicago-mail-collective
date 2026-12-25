// Stripe calls this after a payment. A subscriber only counts once Stripe says they paid.
import Stripe from 'stripe'
import { welcomeEmail } from '../lib/welcome-email.js'

// Until a domain is verified in Resend, the test sender only delivers to the Resend account's own email.
const FROM = process.env.RESEND_FROM || 'Chicago Mail Collective <onboarding@resend.dev>'
const PORTAL_URL = process.env.VITE_STRIPE_PORTAL_URL || 'https://billing.stripe.com/p/login/test_dRmeV66EybsP7sJ5cy8Zq00'
// Subscriber replies go to every address listed here (comma-separated).
const REPLY_TO = (process.env.REPLY_TO || 'hello@chicagomailcollective.com, trinitybrandt@gmail.com').split(',').map((s) => s.trim()).filter(Boolean)

function sendEmail(body) {
  return fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, ...body }),
  })
}

export default async (req) => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const raw = await req.text()
  let event
  try {
    event = stripe.webhooks.constructEvent(raw, req.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)
  } catch {
    return new Response('Bad signature', { status: 400 })
  }

  if (event.type === 'checkout.session.completed' && event.data.object.payment_status === 'paid') {
    const s = event.data.object
    const name = s.metadata?.name || ''
    const email = s.customer_details?.email || s.customer_email || ''
    const to = process.env.NOTIFY_EMAIL || 'hifamousou@gmail.com'
    const text = [
      'New paid subscriber for the Chicago Mail Collective.',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Mailing address: ${s.metadata?.address || ''}`,
      `Paid: $${(s.amount_total / 100).toFixed(2)} (recurring every 2 months)`,
      `Stripe payment: ${s.id}`,
    ].join('\n')
    // Flag international subscribers in the subject, since their postage and customs form differ.
    const abroad = s.metadata?.country && s.metadata.country !== 'US'
    const r = await sendEmail({ to: [to], subject: `New paid subscriber${abroad ? ' (international)' : ''}: ${name}`, text })
    if (!r.ok) return new Response('Email failed', { status: 500 }) // Stripe will retry

    // Welcome email to the subscriber. Never fail the webhook over it: a retry would re-send the editor's email.
    if (email) {
      const mail = welcomeEmail({
        first: name.split(' ')[0] || 'there',
        code: (process.env.SUBSCRIBER_CODE || '').trim(),
        nextIssue: (process.env.NEXT_ISSUE || '').trim(), // e.g. "Issue 3, shipping January 2027"
        site: (process.env.URL || '').replace(/\/+$/, ''),
        portalUrl: PORTAL_URL,
      })
      try {
        const w = await sendEmail({ to: [email], reply_to: REPLY_TO, ...mail })
        if (!w.ok) console.error('welcome email failed', w.status, await w.text())
      } catch (err) {
        console.error('welcome email failed', err)
      }
    }
  }
  return new Response('ok')
}
