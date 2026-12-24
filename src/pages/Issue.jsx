import { Link, Navigate, useParams } from 'react-router-dom'
import { useArchive } from '../auth.jsx'
import { T, useContent } from '../content.jsx'
import { useIssues } from '../issues.js'

export default function Issue() {
  const { id } = useParams()
  const { unlocked, pdfs } = useArchive()
  const { content, editMode } = useContent()
  const issue = useIssues({ includeDrafts: editMode }).find((i) => String(i.id) === id)
  if (!issue) return <Navigate to="/issues" replace />
  const pdf = pdfs?.[issue.id]
  return (
    <section className="page narrow">
      <Link className="back" to="/issues">← All issues</Link>
      <div className="reader-top">
        {issue.cover ? <img className="reader-cover" src={issue.cover} alt={`Cover art for ${content[`issue.${issue.id}.name`] || issue.name}`} /> : <div className="reader-cover no-cover">No cover yet</div>}
        <div>
          <T as="strong" k={`issue.${issue.id}.date`}>{issue.date}</T>
          <T as="h2" k={`issue.${issue.id}.name`} className="reader-title">{issue.name}</T>
          {(content[`issue.${issue.id}.desc`] || editMode) && <T as="p" k={`issue.${issue.id}.desc`}>Add a short description of this issue.</T>}
          {unlocked ? (
            <>
              <T as="p" k="issue.intro">You’re reading as a subscriber. Here’s what’s inside.</T>
              {pdf ? <a className="btn dark" href={pdf} target="_blank" rel="noopener noreferrer">Download the full issue (PDF)</a>
                : <p className="small">The full PDF for this issue isn’t up yet.</p>}
            </>
          ) : (
            <>
              <T as="p" k="issue.preview">Here’s a taste of what’s inside. Subscribers get the full issue in print, and can read every past issue online.</T>
              <div className="cta-row left">
                <Link className="btn pink-btn" to="/subscribe">Subscribe</Link>
                <Link className="btn outline" to="/issues">I have a code</Link>
              </div>
            </>
          )}
        </div>
      </div>
      <h3>Inside</h3>
      <div className="stack">
        {issue.stories.map((s, j) => (
          <article key={j} className="card cream"><T as="h4" k={`issue.${issue.id}.story.${j}.title`}>{s.title}</T><T as="strong" k={`issue.${issue.id}.story.${j}.author`}>{s.author}</T><T as="p" k={`issue.${issue.id}.story.${j}.excerpt`}>{s.excerpt}</T></article>
        ))}
      </div>
    </section>
  )
}
