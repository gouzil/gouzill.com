import fs from 'node:fs'

const posts = JSON.parse(fs.readFileSync(new URL('../docs/.vitepress/generated/posts.json', import.meta.url), 'utf8')).filter((post) => !post.hidden)
const slug = (name) => name.trim().replace(/\s+/g, '-')
export function tagPaths() {
  return [...new Set(posts.flatMap((post) => post.tags))].map((name) => ({ params: { tag: slug(name), tagName: name } }))
}
export function categoryPaths(depth) {
  const paths = new Map()
  for (const post of posts) {
    if (post.categories.length < depth) continue
    const names = post.categories.slice(0, depth)
    const segments = names.map(slug)
    paths.set(segments.join('/'), { params: { parent: segments[0], ...(depth === 2 ? { child: segments[1] } : {}), categoryPath: names.join('/') } })
  }
  return [...paths.values()]
}
export function archivePaths(monthly) {
  const dates = [...new Set(posts.map((post) => post.dateLabel.slice(0, monthly ? 7 : 4)).filter(Boolean))]
  return dates.map((date) => { const [year, month] = date.split('-'); return { params: { year, ...(month ? { month } : {}) } } })
}
