import { Link } from 'react-router-dom'
import { T, useText } from '../content.jsx'
import { useIssues } from '../issues.js'
import ometepe from '../assets/ometepe.jpg'

export default function Home() {
  const issueNo = useText('banner.issue', '3') // falls back to 3 if banner.issue doesnt get anything 
  const shipDate = useText('banner.date', 'January 2027')
  const issues = useIssues()
  // Quote the newest issue that has a story in it; show the two newest covers.
  const latest = [...issues].reverse().find((i) => i.stories.length) || issues[0]
  const story = latest.stories[0]
  const recent = issues.slice(-2)
  // Use the admin-edited wording of the story, if any.
  const k = `issue.${latest.id}.story.0`
  const excerpt = useText(`${k}.excerpt`, story.excerpt)
  const author = useText(`${k}.author`, story.author)
  const title = useText(`${k}.title`, story.title)
  return (
    <>
      <section className="hero">
        <T as="p" k="home.eyebrow" className="eyebrow">Short stories by Chicagoans · In your mailbox</T>
        <T as="h1" k="home.title">Join our mail club!</T>
        <T as="p" k="home.lede" className="lede">A Chicago newsletter of short stories written by local Chicagoans, custom printed and mailed to you. $5, $10 or $15 an issue, on a sliding scale.</T>
        <div className="cta-row">
          <Link className="btn dark" to="/subscribe"><T k="home.cta">Subscribe</T></Link>
          <Link className="btn outline" to="/issues"><T k="home.cta2">See past issues</T></Link>
        </div>
        <p className="ship-note">Issue {issueNo} ships {shipDate}</p>
      </section>

      <section className="page home-inside">
        <T as="h2" k="home.inside.title">What lands in your mailbox</T>
        <div className="home-prints">
          {recent.map((i, n) => (
            <Link key={i.id} to="/issues" className="print home-print" style={{ transform: `rotate(${n % 2 ? 2 : -2.5}deg)` }}>
              <span className="tape" />
              {i.cover ? <img src={i.cover} alt={`Cover art for ${i.name}`} /> : <div className="no-cover">Cover coming soon</div>}
              <span className="small"><T k={`issue.${i.id}.name`}>{i.name}</T> · {i.stories.length} {i.stories.length === 1 ? 'story' : 'stories'}</span>
            </Link>
          ))}
          <figure className="print home-print" style={{ transform: 'rotate(-1deg)' }}>
            <span className="tape" />
            <img src={ometepe} alt="Watercolor of a white heron in front of a volcano and green trees on Ometepe" />
            <T as="figcaption" k="home.art.cap">Original art in every issue</T>
          </figure>
        </div>

        <blockquote className="card cream home-quote">
          <p>“{excerpt}”</p>
          <footer><strong>{author}</strong>, “{title},” <T k={`issue.${latest.id}.name`}>{latest.name}</T></footer>
          <Link to={`/issues/${latest.id}`}>Read more excerpts →</Link>
        </blockquote>

        <div className="grid home-how">
          <div className="card"><T as="h3" k="home.how1.title">Written here</T><T as="p" k="home.how1.body">Every story is by someone who lives in Chicago: neighbors, friends and young artists.</T></div>
          <div className="card"><T as="h3" k="home.how2.title">Custom printed</T><T as="p" k="home.how2.body">Each issue is custom printed with original art, and sometimes a sticker or two.</T></div>
          <div className="card"><T as="h3" k="home.how3.title">Mailed to you</T><T as="p" k="home.how3.body">A new issue every other month. Pay $5, $10 or $15, whatever feels right. Cancel anytime.</T></div>
        </div>

        <div className="home-end">
          <Link className="btn pink-btn" to="/subscribe">Subscribe for Issue {issueNo}</Link>
        </div>
      </section>
    </>
  )
}
