import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { createMarkdownRenderer } from 'vitepress'

const root = process.cwd()
const docsDir = path.join(root, 'docs')
const generatedDir = path.join(docsDir, '.vitepress', 'generated')
const publicDir = path.join(docsDir, 'public')
const siteUrl = 'https://www.gouzill.com'
fs.mkdirSync(generatedDir, { recursive: true })
fs.mkdirSync(publicDir, { recursive: true })
const markdown = await createMarkdownRenderer(docsDir)

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(file) : [file]
  })
}
function isoDate(value) {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.valueOf()) ? '' : date.toISOString()
}
function esc(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}
function renderFeedContent(content, relative) {
  const html = markdown.render(content, { relativePath: relative })
  return html.replace(/(<img\b[^>]*\bsrc=")([^"#?]+)([^"]*")/gi, (match, before, src, after) => {
    if (!src.startsWith('./') && !src.startsWith('../')) return match
    const asset = path.resolve(docsDir, path.dirname(relative), src)
    const assetRelative = path.relative(docsDir, asset)
    if (assetRelative.startsWith('..') || !fs.existsSync(asset) || !fs.statSync(asset).isFile()) return match
    const target = path.join(publicDir, 'feed-assets', assetRelative)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.copyFileSync(asset, target)
    const url = `${siteUrl}/feed-assets/${assetRelative.split(path.sep).map(encodeURIComponent).join('/')}`
    return `${before}${url}${after}`
  })
}

const posts = walk(docsDir)
  .filter((file) => file.endsWith('.md') && file.includes(`${path.sep}20`))
  .map((file) => {
    const parsed = matter(fs.readFileSync(file, 'utf8'))
    const relative = path.relative(docsDir, file).replaceAll(path.sep, '/')
    const urlPath = `/${relative.replace(/\.md$/, '').replace(/\/index$/, '')}/`.replaceAll('//', '/')
    const date = isoDate(parsed.data.date)
    return {
      title: parsed.data.title ?? path.basename(file, '.md'),
      date,
      dateLabel: date ? date.slice(0, 10) : '',
      tags: Array.isArray(parsed.data.tags) ? parsed.data.tags : parsed.data.tags ? [parsed.data.tags] : [],
      categories: Array.isArray(parsed.data.categories) ? parsed.data.categories : parsed.data.categories ? [parsed.data.categories] : [],
      hidden: parsed.data.hidden === true,
      url: urlPath,
      description: parsed.data.description ?? '',
      cover: parsed.data.cover ?? '',
      feedContent: renderFeedContent(parsed.content, relative),
    }
  })
  .sort((a, b) => b.date.localeCompare(a.date))

fs.writeFileSync(path.join(generatedDir, 'posts.json'), JSON.stringify(posts.map(({ feedContent, ...post }) => post), null, 2) + '\n')
const visible = posts.filter((post) => !post.hidden)
const updated = visible[0]?.date || new Date().toISOString()
const entries = visible.slice(0, 20).map((post) => `  <entry>\n    <title>${esc(post.title)}</title>\n    <id>${siteUrl}${post.url}</id>\n    <link href="${siteUrl}${post.url}"/>\n    <published>${post.date || updated}</published>\n    <updated>${post.date || updated}</updated>\n    <summary>${esc(post.description)}</summary>\n    <content type="html">${esc(post.feedContent)}</content>\n  </entry>`).join('\n')
fs.writeFileSync(path.join(publicDir, 'atom.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom">\n  <follow_challenge>\n    <feedId>64651821296373760</feedId>\n    <userId>61270279001908224</userId>\n  </follow_challenge>\n  <title>${esc('Hi,gouzi')}</title>\n  <id>${siteUrl}/</id>\n  <author><name>gouzi</name></author>\n  <link href="${siteUrl}/"/>\n  <link rel="self" href="${siteUrl}/atom.xml"/>\n  <updated>${updated}</updated>\n${entries}\n</feed>\n`)
const urls = ['/', '/about/', ...visible.map((post) => post.url)]
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${siteUrl}${url}</loc></url>`).join('\n')}\n</urlset>\n`)
