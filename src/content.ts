import bundle from './generated/content.json'

export type LinkKind = 'donate' | 'join' | 'volunteer' | 'apply' | 'tickets' | 'rsvp' | 'video-call' | 'form' | 'document' | 'buy' | 'newsletter' | 'website'
export interface Link { label: string; url: string; kind: LinkKind; note?: string; primary?: boolean }
export interface Attachment { label: string; url: string }
export interface Venue { slug: string; name: string; address: string; page: string | null }
export interface Organization {
  slug: string; name: string; shortName: string; kind: string; parent: string | null; blurb: string; body: string
  meetingCadence: string; defaultPlace: string | null; defaultVideoLink: string; videoNote?: string
  roles: { role: string; person: string; email: string }[]; links: Link[]
}
export interface Program {
  slug: string; name: string; kind: 'series' | 'project'; status: string; organization: string | null; partners: string
  summary: string; body: string; hero: string; links: Link[]; firstYear: number; featured: boolean; faq: unknown[]; usually?: string
}
export interface Page { slug: string; title: string; section: string; summary: string; body: string; links: Link[]; hero: string }
export interface Post {
  slug: string; title: string; date: string; kind: string; organization: string | null; programs: string[]
  body: string; attachments: Attachment[]; event?: string | null; featured: boolean
  image?: string; link?: { label: string; url: string }
}
export interface Event {
  slug: string; title: string; start: string; end: string; allDay: boolean; datePrecision: string
  place: string | null; placeText: string; kind: string; organization: string | null; programs: string[]
  description: string; image: string; links: Link[]; status: string; featured: boolean; source: 'org' | 'community'; sourceUrl: string
}

export interface Home {
  archive: { image: string; caption: string; credit?: string; link: string; linkLabel: string }[]
  openCalls: { who: string; what: string; link: string; months?: number[] }[]
  resources: { label: string; link: string }[]
  /** What and where Cabbagetown is, in the old site's own words. */
  intro?: string
  /** Calendars a neighbor can subscribe to. */
  calendars?: { label: string; url: string }[]
}

const data = bundle as unknown as {
  home: Home; venues: Venue[]; organizations: Organization[]; programs: Program[]; pages: Page[]; posts: Post[]; events: Event[]
}

export const home = data.home
export const venues = data.venues
export const organizations = data.organizations
export const programs = data.programs
export const pages = data.pages
export const posts = data.posts.slice().sort((a, b) => b.date.localeCompare(a.date))
// News: short dated posts from any group. Agendas and newspaper issues have their own lists.
export const news = posts.filter(p => ['update', 'report', 'document'].includes(p.kind))
// A post's date may be a day (2026-11-16) or only a month (2026-11), when that is all anyone recorded.
export const postDate = (p: Post, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  const monthOnly = p.date.length === 7
  const { day: _d, weekday: _w, ...rest } = opts
  return new Date(monthOnly ? p.date + '-15T12:00:00' : p.date + 'T12:00:00').toLocaleDateString('en-US', { timeZone: 'America/New_York', ...(monthOnly ? rest : opts) })
}
export const events = data.events.slice().sort((a, b) => a.start.localeCompare(b.start))

export const org = (slug: string | null | undefined) => organizations.find(o => o.slug === slug)
export const program = (slug: string | null | undefined) => programs.find(p => p.slug === slug)
export const page = (slug: string) => pages.find(p => p.slug === slug)
export const venue = (slug: string | null | undefined) => venues.find(v => v.slug === slug)

// "Now" is the real clock. The data runs through late 2026, so the prototype
// is live-ish when viewed in late 2026 and shows an archive after that.
export const now = () => new Date()

export function upcoming(opts: { source?: 'org' | 'community'; organization?: string; program?: string; kind?: string; limit?: number; from?: Date } = {}) {
  // Compare as dates: the data's times carry a -05:00 offset, so comparing text drops today's events early.
  const from = (opts.from ?? now()).getTime()
  let list = events.filter(e => new Date(e.end).getTime() >= from && e.status !== 'cancelled')
  if (opts.source) list = list.filter(e => e.source === opts.source)
  if (opts.organization) list = list.filter(e => e.organization === opts.organization)
  if (opts.program) list = list.filter(e => e.programs.includes(opts.program!))
  if (opts.kind) list = list.filter(e => e.kind === opts.kind)
  return opts.limit ? list.slice(0, opts.limit) : list
}
export function past(opts: { organization?: string; program?: string; kind?: string } = {}) {
  const to = now().toISOString()
  let list = events.filter(e => e.end < to)
  if (opts.organization) list = list.filter(e => e.organization === opts.organization)
  if (opts.program) list = list.filter(e => e.programs.includes(opts.program!))
  if (opts.kind) list = list.filter(e => e.kind === opts.kind)
  return list.reverse()
}
/** Things that are only ever calendar entries: no page of their own. */
const CALENDAR_ONLY = ['game-night', 'cookie-swap', 'cabbagetown-runners']
/** Standing things that are listed under Neighborhood as a place, not under Events. */
const STANDING = ['stacks-squares']
/** Named annual events and series: the programs listed under Events. */
export const festivals = programs.filter(p => p.kind === 'series' && !CALENDAR_ONLY.includes(p.slug) && !STANDING.includes(p.slug))
/** Projects also show on the page of the place they change. */
const PROJECT_PLACE: Record<string, string> = { amphitheatre: 'park', playscapes: 'park', 'krog-pocket-park': 'krog' }
export const projectsAt = (pageSlug: string) => programs.filter(p => PROJECT_PLACE[p.slug] === pageSlug)
/** Everything with a page of its own gets one short address, like the old site: /playscapes. */
export const programHref = (p: Program) => (CALENDAR_ONLY.includes(p.slug) ? '' : `/${p.slug}`)
export const lastHeld = (slug: string) => past({ program: slug }).find(e => e.kind !== 'meeting')
export const nextMeeting = (organization: string) => upcoming({ organization, kind: 'meeting', limit: 1 })[0]
export const postsFor = (opts: { kind?: string; organization?: string; program?: string }) =>
  posts.filter(p => (!opts.kind || p.kind === opts.kind) && (!opts.organization || p.organization === opts.organization) && (!opts.program || p.programs.includes(opts.program!)))

/** Every link of a kind across programs, organizations and pages, de-duplicated by URL. */
export function linksOfKind(kind: LinkKind) {
  const out: { link: Link; owner: { type: 'program' | 'organization' | 'page'; slug: string; name: string } }[] = []
  const seen = new Set<string>()
  const add = (link: Link, owner: (typeof out)[number]['owner']) => {
    if (link.kind !== kind) return
    const key = link.url.replace(/\/$/, '')
    if (seen.has(key)) return
    seen.add(key); out.push({ link, owner })
  }
  programs.forEach(p => p.links.forEach(l => add(l, { type: 'program', slug: p.slug, name: p.name })))
  organizations.forEach(o => o.links.forEach(l => add(l, { type: 'organization', slug: o.slug, name: o.shortName })))
  return out
}

export const groupByYear = <T extends { date?: string; start?: string }>(items: T[]) => {
  const map = new Map<string, T[]>()
  for (const it of items) {
    const y = (it.date ?? it.start ?? '').slice(0, 4)
    if (!map.has(y)) map.set(y, [])
    map.get(y)!.push(it)
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
}

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  new Date(iso).toLocaleDateString('en-US', { timeZone: 'America/New_York', ...opts })
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).replace(':00', '')
export const fmtMonth = (iso: string) => new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'long', year: 'numeric' })
export const videoLink = (e: Event) => e.links.find(l => l.kind === 'video-call')?.url || (e.organization ? org(e.organization)?.defaultVideoLink : '') || ''
/** What you need besides the link to get into an online meeting: an ID or passcode. Only when the event uses its group's usual link. */
export const videoNote = (e: Event) => { const o = org(e.organization); return o?.videoNote && videoLink(e) === o.defaultVideoLink ? o.videoNote : '' }
