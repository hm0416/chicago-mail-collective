import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { EMAIL, INSTAGRAM, INSTAGRAM_URL, PORTAL_URL } from '../config.js'
import { AdminBar, AdminLink, T, useContent, useText } from '../content.jsx'
import logo from '../assets/logo_black.png'
import flowerL from '../assets/flowerL.png'
import flowerR from '../assets/flowerR.png'

// Fixed spots so the flowers stay put from page to page.
const flowers = [
  [flowerL, 230, 'left:2%', 92, -8], [flowerR, 270, 'right:3%', 118, 9],
  [flowerR, 520, 'left:-1%', 104, -18], [flowerL, 720, 'right:1%', 88, 14],
  [flowerL, 880, 'left:3%', 124, 6], [flowerR, 1020, 'right:4%', 96, -12],
  [flowerR, 1300, 'left:1%', 110, 11], [flowerL, 1500, 'right:2%', 130, -6],
  [flowerL, 1700, 'left:5%', 90, 16], [flowerR, 1900, 'right:6%', 100, -15],
]
// [path, label, short label for phones]
const tabs = [['/', 'Home'], ['/about', 'About'], ['/community', 'Community & Artists', 'Artists'], ['/subscribe', 'Subscribe'], ['/issues', 'Past Issues', 'Issues'], ['/faq', 'FAQ']]
export default function Layout() {
  const { pathname } = useLocation()
  const { editMode } = useContent()
  const issueNo = useText('banner.issue', '3')
  const shipDate = useText('banner.date', 'January 2027')
  const banner = `Next issue release  ✿  Issue ${issueNo}  ✿  anticipated shipping: ${shipDate}  ✿  printed & mailed to your door  ✿  `
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className={'site' + (editMode ? ' editing' : '')}>
      <AdminBar />
      {flowers.map(([src, top, side, w, rot], i) => {
        const [k, v] = side.split(':')
        return <img key={i} className={'flower ' + (k === 'left' ? 'l' : 'r')} src={src} alt="" aria-hidden="true" style={{ top, [k]: v, '--w': `${w}px`, '--rot': `${rot}deg` }} />
      })}
      <div className="content">
        <header className="header">
          <Link to="/" aria-label="Chicago Mail Collective, home"><img className="logo" src={logo} alt="Chicago Mail Collective" /></Link>
          <nav>
            {tabs.map(([to, label, short]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'tab' + (to === '/' ? ' tab-home' : '') + (isActive || (to === '/issues' && pathname.startsWith('/issues')) ? ' active' : '')}>{short ? <><span className="long">{label}</span><span className="short">{short}</span></> : label}</NavLink>
            ))}
          </nav>
        </header>
        <div className="marquee" aria-label={`Next issue release: Issue ${issueNo}, anticipated shipping ${shipDate}`}>
          <div className="track" aria-hidden="true"><span>{banner.repeat(2)}</span><span>{banner.repeat(2)}</span></div>
        </div>
        <main><Outlet /></main>
        <footer className="footer">
          <T as="p" k="footer.contact" className="contact-label">Contact the editor</T>
          <a className="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <Signup />
          <p className="footer-links">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram {INSTAGRAM}</a>
            <span aria-hidden="true"> · </span>
            <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer">Manage or cancel your subscription</a>
          </p>
          <T as="p" k="footer.thanks">Thank you for your support! Made in Chicago, mailed around the world.</T>
          <AdminLink />
        </footer>
      </div>
    </div>
  )
}

// Not ready to subscribe? Leave an email for issue news. Stored by Netlify Forms (see the hidden form in index.html).
function Signup() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle')
  async function submit(e) {
    e.preventDefault()
    setState('busy')
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'updates', email }).toString() })
      setState(r.ok ? 'done' : 'error')
    } catch { setState('error') }
  }
  if (state === 'done') return <p className="signup-done">Thanks! We’ll email you when the next issue is on its way.</p>
  return (
    <form className="signup" onSubmit={submit}>
      <T as="label" k="footer.signup" htmlFor="signup-email">Not ready to subscribe? Get an email when the next issue ships.</T>
      <div className="signup-row">
        <input id="signup-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn dark" disabled={state === 'busy'}>Notify me</button>
      </div>
      {state === 'error' && <p role="alert" className="error">That didn’t go through. Please try again.</p>}
    </form>
  )
}
