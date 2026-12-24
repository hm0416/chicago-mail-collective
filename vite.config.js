import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Link previews (iMessage, Instagram, etc.) need a full image address. Netlify sets URL during its build.
const site = (process.env.URL || '').replace(/\/+$/, '')
const previewTags = () => ({
  name: 'preview-tags',
  transformIndexHtml: (html) => html.replace('%SITE_URL%', site),
})

export default defineConfig({ plugins: [react(), previewTags()] })
