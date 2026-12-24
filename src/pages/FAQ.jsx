import { Link } from 'react-router-dom'
import { EMAIL, PORTAL_URL } from '../config.js'
import { T, useText } from '../content.jsx'

export default function FAQ() {
  const issueNo = useText('banner.issue', '3')
  const shipDate = useText('banner.date', 'January 2027')
  return (
    <section className="page narrow">
      <T as="h2" k="faq.title">FAQ</T>
      <div className="faq">
        <details><summary><T k="faq.when.q">When am I charged, and when do I get my first issue?</T></summary>
          <p>You’re charged today, then every other month after that. Your first issue is the next one we mail: Issue {issueNo}, shipping {shipDate}.</p></details>
        <details><summary><T k="faq.often.q">How often does it come?</T></summary>
          <T as="p" k="faq.often.a">Every other month, so about six issues a year.</T></details>
        <details><summary><T k="faq.where.q">Where do you ship?</T></summary>
          <T as="p" k="faq.where.a">Anywhere in the United States. We don’t ship internationally yet.</T></details>
        <details><summary><T k="faq.tiers.q">What’s the difference between $5, $10 and $15?</T></summary>
          <T as="p" k="faq.tiers.a">Nothing in what you get: every subscriber receives the same printed issue. The sliding scale lets you pay what fits your budget. Paying more helps keep the lower price available and supports the artists.</T></details>
        <details><summary><T k="faq.cancel.q">How do I cancel or change my card?</T></summary>
          <p>Anytime, on your own: <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer">manage your subscription</a> and Stripe will email you a sign-in link. The link is also in your welcome email and at the bottom of every page.</p></details>
        <details><summary><T k="faq.move.q">I moved. How do I change my address?</T></summary>
          <p>Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> with your new address before the next issue ships.</p></details>
        <details><summary><T k="faq.archive.q">Can I read past issues?</T></summary>
          <T as="p" k="faq.archive.a">Yes. After you subscribe you’ll get a code that unlocks every past issue on the Past Issues page.</T></details>
      </div>
      <p className="faq-link"><T k="faq.more">Still have a question?</T> Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>, or <Link to="/subscribe">subscribe here</Link>.</p>
    </section>
  )
}
