import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EMAIL } from '../config.js'
import { useArchive } from '../auth.jsx'
import { T, useContent } from '../content.jsx'
import { supabase } from '../supabase.js'
import { ADDED_KEY, HIDDEN_KEY, parseAdded, parseHidden, uploadCover, useIssues } from '../issues.js'

function PdfUpload({ id }) {
  const [msg, setMsg] = useState('')
  async function pick(e) {
    const file = e.target.files[0]
    if (!file) return
    setMsg('Uploading…')
    const { error } = await supabase.storage.from('issues').upload(`issue-${id}.pdf`, file, { upsert: true, contentType: 'application/pdf' })
    setMsg(error ? 'Upload failed: ' + error.message : 'Uploaded. Subscribers see it now.')
  }
  return <label className="pdf-upload">Upload PDF for this issue<input type="file" accept="application/pdf" onChange={pick} />{msg && <span>{msg}</span>}</label>
}

function CoverUpload({ id }) {
  const { content, save } = useContent()
  const [msg, setMsg] = useState('')
  async function pick(e) {
    const file = e.target.files[0]
    if (!file) return
    setMsg('Uploading…')
    try {
      const url = await uploadCover(id, file)
      await save(`issue.${id}.cover`, url, content[`issue.${id}.cover`] ?? '')
      setMsg('Cover updated.')
    } catch (err) {
      setMsg('Upload failed: ' + (err.message || err))
    }
  }
  return <label className="pdf-upload">Upload cover image<input type="file" accept="image/*" onChange={pick} />{msg && <span>{msg}</span>}</label>
}

function IssueAdmin({ issue }) {
  const { content, save } = useContent()
  const added = parseAdded(content)
  const prevAdded = content[ADDED_KEY] ?? '[]'
  const countKey = `issue.${issue.id}.storycount`
  const addStory = () => save(countKey, String(issue.stories.length + 1), content[countKey] ?? String(issue.stories.length))
  const togglePublish = () => save(ADDED_KEY, JSON.stringify(added.map((a) => (a.id === issue.id ? { ...a, published: !a.published } : a))), prevAdded)
  return (
    <div className="issue-admin">
      <CoverUpload id={issue.id} />
      <PdfUpload id={issue.id} />
      <div className="issue-admin-row">
        <button type="button" className="btn small-btn" onClick={addStory}>+ Add story</button>
        {issue.added && <button type="button" className="btn small-btn pink-btn" onClick={togglePublish}>{issue.published ? 'Unpublish' : 'Publish'}</button>}
      </div>
    </div>
  )
}

// Small and tucked in the bottom-right corner so it isn't hit by accident; always asks first, and Undo can reverse it.
function DeleteIssue({ issue }) {
  const { content, save } = useContent()
  const name = content[`issue.${issue.id}.name`] || issue.name
  function remove() {
    if (!confirm(`Delete “${name}” from the site? You can undo right after with the Undo button.`)) return
    if (issue.added) save(ADDED_KEY, JSON.stringify(parseAdded(content).filter((a) => a.id !== issue.id)), content[ADDED_KEY] ?? '[]')
    else save(HIDDEN_KEY, JSON.stringify([...parseHidden(content), issue.id]), content[HIDDEN_KEY] ?? '[]')
  }
  return <button type="button" className="issue-delete" onClick={remove} aria-label={`Delete ${name}`}>Delete issue</button>
}

function AddIssue({ all }) {
  const { content, save } = useContent()
  function add() {
    const id = Math.max(0, ...all.map((i) => i.id)) + 1
    save(ADDED_KEY, JSON.stringify([...parseAdded(content), { id, stories: 1, published: false }]), content[ADDED_KEY] ?? '[]')
  }
  return (
    <button type="button" className="card add-issue" onClick={add}>
      <span className="add-plus" aria-hidden="true">+</span>
      <span>Add an issue</span>
      <span className="small">It starts as a draft only admins can see.</span>
    </button>
  )
}

export default function Issues() {
  const { content, editMode } = useContent()
  const { unlocked, unlock, logout } = useArchive()
  const all = useIssues({ includeDrafts: true })
  const issues = editMode ? all : all.filter((i) => i.published)
  const [code, setCode] = useState('')
  const [bad, setBad] = useState(false)
  async function submit(e) { e.preventDefault(); setBad(!(await unlock(code))) }
  return (
    <section className="page">
      <T as="h2" k="issues.title">Past Issues</T>
      {unlocked ? (
        <div className="banner"><T k="issues.unlocked">Subscriber view: every issue is unlocked.</T><button className="btn yellow" onClick={logout}>Log out</button></div>
      ) : (
        <>
          <T as="p" k="issues.intro" className="intro">Anyone can read excerpts. Subscribers can read every full issue: enter the code from your welcome email or thank-you page.</T>
          <form className="code-row" onSubmit={submit}>
            <label htmlFor="code"><strong>Subscriber code</strong></label>
            <input id="code" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="btn dark">Unlock archive</button>
            {bad && <span role="alert" className="error">That code didn’t work. Try again or <a href={`mailto:${EMAIL}`}>email us</a>.</span>}
          </form>
        </>
      )}
      <div className="grid">
        {issues.map((i) => {
          const descKey = `issue.${i.id}.desc`
          return (
            <article key={i.id} className={'card issue' + (i.published ? '' : ' draft')}>
              {!i.published && <span className="draft-badge">Draft: only admins see this</span>}
              {i.cover ? <img src={i.cover} alt={`Cover art for ${content[`issue.${i.id}.name`] || i.name}`} /> : <div className="no-cover">No cover yet</div>}
              <T as="div" k={`issue.${i.id}.date`} className="small" style={{ fontWeight: 700 }}>{i.date}</T>
              <T as="h3" k={`issue.${i.id}.name`}>{i.name}</T>
              {(content[descKey] || editMode) && <T as="p" k={descKey} className="issue-desc">Add a short description of this issue.</T>}
              <ul className="stories">{i.stories.map((s, j) => (
                <li key={j}><T className="story-title" k={`issue.${i.id}.story.${j}.title`}>{s.title}</T><T className="story-author" k={`issue.${i.id}.story.${j}.author`}>{s.author}</T></li>
              ))}</ul>
              {editMode && <IssueAdmin issue={i} />}
              {unlocked ? <Link className="btn pink-btn self-start" to={`/issues/${i.id}`}>Read this issue →</Link>
                : <><Link className="btn outline self-start" to={`/issues/${i.id}`}>Read excerpts →</Link><div className="lock"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1E2418" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>Full issue: subscribers only</div></>}
              {editMode && <DeleteIssue issue={i} />}
            </article>
          )
        })}
        {editMode && <AddIssue all={all} />}
      </div>
    </section>
  )
}
