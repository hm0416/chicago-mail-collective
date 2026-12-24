// All issues: the built-in ones from data.js plus any an admin added on the Past Issues page.
// Added issues live in the content table under 'issues.added' as JSON: [{ id, stories, published }].
// Their words use the same editable keys as the built-in ones (issue.<id>.name, issue.<id>.story.<n>.title, ...).
// Any issue's story count can be raised with issue.<id>.storycount; deleted built-in issues are listed in 'issues.hidden'.
import { issues as builtIn } from './data.js'
import { useContent } from './content.jsx'
import { supabase } from './supabase.js'

export const ADDED_KEY = 'issues.added'
export const HIDDEN_KEY = 'issues.hidden'

export const parseAdded = (content) => {
  try { return JSON.parse(content[ADDED_KEY] || '[]') } catch { return [] }
}

export const parseHidden = (content) => {
  try { return JSON.parse(content[HIDDEN_KEY] || '[]') } catch { return [] }
}

const placeholderStory = () => ({ title: 'Story title', author: 'Author name', excerpt: 'Paste a line or two from the story here.' })

// includeDrafts: admins in edit mode also see unpublished issues.
export function useIssues({ includeDrafts = false } = {}) {
  const { content } = useContent()
  const hidden = parseHidden(content)
  const list = [
    ...builtIn.filter((i) => !hidden.includes(i.id)).map((i) => ({ ...i, published: true })),
    ...parseAdded(content).map((a) => ({
      id: a.id,
      name: `Issue ${a.id}`,
      date: 'Add a date',
      cover: null,
      stories: Array.from({ length: a.stories || 0 }, placeholderStory),
      published: !!a.published,
      added: true,
    })),
  ].map((i) => {
    const count = Number(content[`issue.${i.id}.storycount`] ?? i.stories.length)
    const stories = Array.from({ length: count }, (_, n) => i.stories[n] || placeholderStory())
    return { ...i, stories, cover: content[`issue.${i.id}.cover`] || i.cover }
  })
  return includeDrafts ? list : list.filter((i) => i.published)
}

// Shrinks big phone photos before upload so covers stay fast to load.
function shrink(file, max = 1400) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((b) => resolve(b || file), 'image/jpeg', 0.85)
      URL.revokeObjectURL(img.src)
    }
    img.onerror = () => resolve(file)
    img.src = URL.createObjectURL(file)
  })
}

// Uploads a cover to the public 'covers' bucket and returns its address.
export async function uploadCover(id, file) {
  const blob = await shrink(file)
  const path = `issue-${id}-${Date.now()}.jpg`
  const { error } = await supabase.storage.from('covers').upload(path, blob, { contentType: 'image/jpeg', upsert: true })
  if (error) {
    if (/bucket not found/i.test(error.message)) throw new Error('the “covers” folder doesn’t exist in Supabase yet. Run the covers SQL from supabase.sql in Supabase’s SQL Editor, then try again.')
    throw error
  }
  return supabase.storage.from('covers').getPublicUrl(path).data.publicUrl
}
