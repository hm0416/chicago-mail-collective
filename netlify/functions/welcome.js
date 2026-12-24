// Thank-you page helper: confirms with Stripe that this checkout was really paid,
// then hands back the subscriber code. Without a paid session id, no code.
import Stripe from 'stripe'

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  let sessionId = ''
  try { ({ sessionId = '' } = await req.json()) } catch {}
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return Response.json({ error: 'invalid' }, { status: 400 })
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
    const s = await stripe.checkout.sessions.retrieve(sessionId)
    if (s.status !== 'complete' || s.payment_status !== 'paid') return Response.json({ error: 'unpaid' }, { status: 402 })
    return Response.json({ code: (process.env.SUBSCRIBER_CODE || '').trim() })
  } catch (err) {
    console.error('welcome failed', err.message)
    return Response.json({ error: 'stripe' }, { status: 500 })
  }
}
