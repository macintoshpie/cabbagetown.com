// Reads content/ (markdown with front matter, and JSON arrays) and writes
// src/generated/content.json. Markdown bodies are rendered to HTML here so the
// browser bundle needs no markdown parser.
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'

const root = path.resolve(new URL('..', import.meta.url).pathname)
const content = path.join(root, 'content')
const outDir = path.join(root, 'src', 'generated')
fs.mkdirSync(outDir, { recursive: true })

marked.setOptions({ gfm: true, breaks: false })

function readMdDir(dir) {
  const full = path.join(content, dir)
  if (!fs.existsSync(full)) return []
  return fs.readdirSync(full).filter(f => f.endsWith('.md')).map(f => {
    const raw = fs.readFileSync(path.join(full, f), 'utf8')
    const { data, content: body } = matter(raw)
    return { ...data, body: marked.parse(body) }
  })
}
function readJsonDir(dir) {
  const full = path.join(content, dir)
  if (!fs.existsSync(full)) return []
  return fs.readdirSync(full).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(fs.readFileSync(path.join(full, f), 'utf8')))
}

const posts = readJsonDir('posts').map(p => ({ ...p, body: p.body ? marked.parse(p.body) : '' }))
const events = readJsonDir('events').map(e => ({ ...e, description: e.description ? marked.parse(e.description) : '' }))

const PLACEHOLDER = /^https?:\/\/(www\.)?(forms\.gle|signupgenius\.com|form\.jotform\.com|drive\.google\.com)\/?$/
const cleanLinks = r => ({ ...r, links: (r.links ?? []).filter(l => !PLACEHOLDER.test(l.url)) })
const HERO = { amphitheatre: 2, 'bake-sale': 5, 'chomp-and-stomp': -1, 'concert-series': 6, 'forward-warrior': 3, playscapes: 1, 'stacks-squares': 0, 'words-on-wylie': 3, krog: 6, park: 5, history: 0, 'community-center': 0, garden: 3 }
const nthImg = (html, n) => n < 0 ? '' : ([...html.matchAll(/<img[^>]+src="([^"]+)"/g)][n] || [])[1] || ''
const withHero = r => ({ ...r, hero: r.hero || nthImg(r.body || '', HERO[r.slug] ?? 0) })

const bundle = {
  generatedAt: new Date().toISOString(),
  venues: JSON.parse(fs.readFileSync(path.join(content, 'venues.json'), 'utf8')),
  organizations: readMdDir('organizations').map(cleanLinks).map(o => ({ ...o, body: o.slug === 'focc' ? o.body : '' })),
  programs: readMdDir('programs').map(cleanLinks).map(withHero),
  pages: readMdDir('pages').map(cleanLinks).map(withHero),
  posts,
  events,
  home: JSON.parse(fs.readFileSync(path.join(content, 'home.json'), 'utf8')),
}
fs.writeFileSync(path.join(outDir, 'content.json'), JSON.stringify(bundle))
const counts = Object.fromEntries(Object.entries(bundle).filter(([k, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length]))
console.log('content bundle written', counts, (fs.statSync(path.join(outDir, 'content.json')).size / 1024 / 1024).toFixed(2) + ' MB')
