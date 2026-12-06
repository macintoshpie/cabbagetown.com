import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Event, fmtDate, fmtMonth, fmtTime, home, news, now, organizations, page, postDate, posts, program, programHref, programs, upcoming, venue, videoLink, videoNote,
} from '../content'
import Zoom from '../components/Zoom'
import './home.css'
import './home-blocks.css'
import './links.css'
import './links-1.css'
import './links-2.css'
import './links-3.css'

const resolveImage = (img: string) =>
  img.startsWith('page:') ? page(img.slice(5))?.hero ?? '' : img.startsWith('program:') ? program(img.slice(8))?.hero ?? '' : img
const pdf = (p?: { attachments: { url: string }[] }) => p?.attachments[0]?.url
const where = (e: Event) => venue(e.place)?.name ?? e.placeText
const wrap = (i: number, n: number) => ((i % n) + n) % n

/** A calendar file for one event, as a link the browser downloads. */
function icsHref(e: Event) {
  const t = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d+/g, '')
  const esc = (x: string) => x.replace(/([,;\\])/g, '\\$1')
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//cabbagetown.com//EN', 'BEGIN:VEVENT', `UID:${e.slug}@cabbagetown.com`,
    `DTSTAMP:${t(e.start)}`, `DTSTART:${t(e.start)}`, `DTEND:${t(e.end)}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(where(e))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)
}
const ymd = (iso: string) => fmtDate(iso, { year: 'numeric', month: '2-digit', day: '2-digit' })
const daysAway = (iso: string) => {
  const d = (x: string) => { const [m, dd, y] = ymd(x).split('/').map(Number); return Date.UTC(y, m - 1, dd) }
  return Math.round((d(iso) - d(now().toISOString())) / 864e5)
}
/** The day in words for the time line: "Tomorrow", "This Saturday", or just the weekday. */
const dayWords = (e: Event) => {
  const n = daysAway(e.start), day = fmtDate(e.start, { weekday: 'long' })
  return n === 1 ? 'Tomorrow' : n > 1 && n < 7 ? `This ${day}` : day
}
/** "Today" or "Tonight", only on the day. */
const todayWord = (e: Event) => {
  const t = fmtTime(e.start)
  return !e.allDay && /PM/.test(t) && Number(t.split(/[: ]/)[0]) % 12 >= 5 ? 'Tonight' : 'Today'
}
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

const poster = (e: Event) => e.image && !/\/\?format=/.test(e.image) ? e.image.replace('1000w', '500w') : ''

// What an open calendar item adds to its row: only what the row could not say.
function EventDetail({ e }: { e: Event }) {
  // the card holds a set number of lines (--lines): the description gets whatever the title, the time and the place don't use
  const facts = useRef<HTMLDivElement>(null)
  const [descLines, setDescLines] = useState(2)
  useEffect(() => {
    const el = facts.current, ev = el?.closest('.v6-ev'), title = ev?.querySelector<HTMLElement>('.v6-t'), time = ev?.querySelector<HTMLElement>('.v6-m')
    if (!el || !title || !time || typeof ResizeObserver === 'undefined') return
    const lines = (x: HTMLElement) => Math.max(1, Math.round(x.offsetHeight / parseFloat(getComputedStyle(x).lineHeight)))
    const measure = () => setDescLines(Math.max(0, (Number(getComputedStyle(el).getPropertyValue('--lines')) || 5) - lines(title) - (lines(time) - 1) - lines(el)))
    const ro = new ResizeObserver(measure); ro.observe(el); ro.observe(title); ro.observe(time); measure()
    return () => ro.disconnect()
  }, [])
  // Only the first sentence: the rest of the old site's text is on the event page.
  const first = (plain(e.description).match(/^.{12,140}?[.!?](?=\s|$)/) ?? [''])[0]
  const img = poster(e)
  const join = e.kind === 'meeting' ? videoLink(e) : ''
  const host = organizations.find(o => o.slug === e.organization)
  const extra = (join && daysAway(e.start) === 0 && videoNote(e)) || first || (join && daysAway(e.start) > 0 ? 'You can join online on the day.' : '')
  return (
    <div className="v6-detail">
      <div className="v6-detail-main">
        <div>
          <div className="v6-facts" ref={facts}>{where(e)}{host && ` · ${host.shortName}`}</div>
          {extra && descLines > 0 && <p className="v6-desc" style={{ WebkitLineClamp: descLines }}>{extra}</p>}
        </div>
        {img && <Zoom className="v6-thumb" src={img} label={`${e.title} poster`} />}
      </div>
      <div className="v6-acts">
        {join && daysAway(e.start) === 0 && <a className="v6-btn v6-primary" href={join} target="_blank" rel="noreferrer">Join online</a>}
        <Link className="v6-btn" to={`/events/${e.slug}`}>Full details</Link>
        {/* not on the day itself: by then it is today, and Join online takes its place */}
        {daysAway(e.start) > 0 && <a className="v6-btn" href={icsHref(e)} download={`${e.slug}.ics`}>Add to calendar</a>}
      </div>
    </div>
  )
}

// The hero. Dates are set as type, not tiles; the open event gets the big numeral and its poster as the card's right side.
// One item is open at a time. On wide screens a closed row and an open card each have one fixed height,
// so the block is the same size whichever is open. The dark fill is kept for today.
function WhatsOn() {
  const list = upcoming().slice(0, 4)
  const [open, setOpen] = useState(0)
  return (
    <section className="v6-b v6-cal">
      <header className="v6-head">
        <h2>Coming up</h2>
        <Link className="v6-out" to="/events">Full calendar</Link>
      </header>
      {!list.length && <p className="v6-none">Nothing on the calendar right now.</p>}
      <ul className="v6-events">
        {list.map((e, k) => {
          const today = daysAway(e.start) === 0
          return (
            <li key={e.slug} className={`v6-ev ${k === open ? 'is-open' : ''} ${today ? 'is-today' : ''}`}>
              <button className="v6-row" aria-expanded={k === open} onClick={() => setOpen(k)}>
                <span className="v6-num"><small>{fmtDate(e.start, { month: 'short' })}</small><b>{fmtDate(e.start, { day: 'numeric' })}</b></span>
                <span className="v6-words">
                  <span className="v6-t">{e.title}</span>
                  <span className="v6-m">{today ? <b>{todayWord(e)}</b> : dayWords(e)} · {e.allDay ? 'All day' : <>{fmtTime(e.start)}<span className="v6-to"> to {fmtTime(e.end)}</span></>}</span>
                </span>
                <span className="v6-chev" aria-hidden>›</span>
              </button>
              <div className="v6-more" aria-hidden={k !== open}><div><EventDetail e={e} /></div></div>
              {poster(e) && <Zoom className="v6-poster" src={poster(e)} label={`${e.title} poster`} />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// The issue's real front page if we have it in public/covers, else a drawn stand-in.
function Cover({ slug, year }: { slug: string; year?: string }) {
  const [missing, setMissing] = useState(false)
  return (
    <>
      {year && <small>{year}</small>}
      {missing
        ? <><b>The Cabbagetown Neighbor</b><i /><span /><em /><em /><em style={{ width: '70%' }} /></>
        : <img src={`covers/${slug}.jpg`} alt="" onError={() => setMissing(true)} />}
    </>
  )
}

// No title: the cover says what it is. This month's issue is in front; the one from 20 years ago runs off the block's edge behind it.
// Tapping the cover in front opens it; tapping the one behind brings it forward.
function Paper() {
  const [oldFront, setOldFront] = useState(false)
  const issues = posts.filter(p => p.kind === 'issue')
  const current = issues[0]
  if (!current) return null
  const y = Number(current.date.slice(0, 4)), m = current.date.slice(5, 7)
  const old = issues.find(p => p.date.slice(5, 7) === m && Number(p.date.slice(0, 4)) <= y - 20)
  const years = old ? y - Number(old.date.slice(0, 4)) : 0
  const shown = oldFront && old ? old : current
  const pick = (wantOld: boolean) => (e: React.MouseEvent) => { if (oldFront !== wantOld) { e.preventDefault(); setOldFront(wantOld) } }
  return (
    <section className="v6-b v6-paper">
      <div className="v6-covers">
        {old && (
          <a className={`v6-cover v6-old ${oldFront ? '' : 'is-back'}`} href={pdf(old)} target="_blank" rel="noreferrer"
            aria-label={oldFront ? `Read ${old.title}` : `Show the ${old.date.slice(0, 4)} issue`} onClick={pick(true)}><Cover slug={old.slug} year={old.date.slice(0, 4)} /></a>
        )}
        <a className={`v6-cover ${oldFront ? 'is-back' : ''}`} href={pdf(current)} target="_blank" rel="noreferrer"
          aria-label={oldFront ? "Show this month's issue" : `Read ${current.title}`} onClick={pick(false)}><Cover slug={current.slug} /></a>
      </div>
      <div className="v6-paper-words">
        <h2 className="v6-label">Cabbagetown Neighbor</h2>
        <div className="v6-paper-title">{fmtMonth(shown.date)}</div>
        <div className="v6-paper-sub">{shown !== current ? `${years} years ago` : current.date.slice(0, 7) === now().toISOString().slice(0, 7) ? 'This month' : 'Latest issue'}</div>
        <div className="v6-acts">
          <a className="v6-btn v6-ink" href={pdf(shown)} target="_blank" rel="noreferrer">Read it</a>
          <Link className="v6-out" to="/newspaper">Every issue</Link>
        </div>
      </div>
    </section>
  )
}

// The picture is the block. Its name and place in the set sit on it as corner labels; the caption is the dark strip under it.
// Tapping the picture, or the arrows, moves through the set; both loop.
function Archive() {
  const items = home.archive.map(a => ({ ...a, image: resolveImage(a.image) })).filter(a => a.image)
  const n = items.length
  const [i, setI] = useState(0)
  if (!n) return null
  const go = (dir: 1 | -1) => setI(wrap(i + dir, n))
  return (
    <section className="v6-b v6-photos">
      <h2 className="sr-only">Photos</h2>
      <div className="v6-frame" onClick={() => go(1)}>
        {items.map((a, k) => <img key={a.image} src={a.image} alt="" className={k === i ? 'is-on' : ''} />)}
      </div>
      <div className="v6-capbar">
        <p className="v6-cap">
          {items[i].caption}
          <Link className="v6-out" to={items[i].link}>{items[i].linkLabel}</Link>
        </p>
        <div className="v6-arrows">
          <span className="v6-count">{i + 1} of {n}</span>
          <button aria-label="Previous" onClick={() => go(-1)}>←</button>
          <button aria-label="Next" onClick={() => go(1)}>→</button>
        </div>
      </div>
    </section>
  )
}

// News: the newest updates from any group, from the last year. At most three per project, so a weekly log can't fill the block.
// A plain typographic list: no pictures, a rule between items, the way out as the last line.
function News() {
  const yearAgo = new Date(now().getTime() - 365 * 864e5).toISOString().slice(0, 10)
  const seen: Record<string, number> = {}
  const list = news.filter(p => p.date >= yearAgo).filter(p => { const k = p.programs[0] ?? p.slug; seen[k] = (seen[k] ?? 0) + 1; return seen[k] <= 3 }).slice(0, 5)
  if (!list.length) return null
  return (
    <section className="v6-b v6-news">
      <div className="v6-head"><h2>News</h2><Link className="v6-out" to="/news">All news</Link></div>
      <ul>
        {list.map(p => {
          const about = programs.find(x => x.slug === p.programs[0])
          // the short name people say: "Amphitheatre", "Playscapes"
          const from = about ? about.slug.replace(/-/g, ' ') : organizations.find(o => o.slug === p.organization)?.shortName
          return (
            <li key={p.slug}>
              <Link to={`/posts/${p.slug}`}>
                <small><span>{postDate(p, { month: 'short', day: 'numeric' })}</span>{from && <span>{from}</span>}</small>
                <b>{p.title}</b>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// Projects under way: one block each: the project's photo, its name and a sentence. The photo and the name open its page, where giving lives. Their news is in the News block and on their own page.
function RightNow() {
  // Every project that is under way, however long since it last posted. Real projects go quiet for months.
  const list = programs.filter(x => x.kind === 'project' && x.status === 'active')
  if (!list.length) return null
  return (
    <>
      <h2 className="sr-only">In the works</h2>
      {list.map(p => {
        return (
          <section key={p.slug} className={`v6-b v6-proj ${list.length % 2 ? 'is-odd' : ''}`}>
            <Link className="v6-proj-pic" to={programHref(p)} tabIndex={-1} aria-hidden>{p.hero && <img src={p.hero} alt="" />}</Link>
            <div className="v6-proj-words">
              <h3><Link to={programHref(p)}>{p.name}</Link></h3>
              {p.summary && <p>{p.summary}</p>}
            </div>
          </section>
        )
      })}
    </>
  )
}

export default function Home() {
  return (
    <div className="hm hv6">
      <h1 className="sr-only">Cabbagetown</h1>
      <div className="v6-stage">
        <WhatsOn />
        <Paper />
        <News />
        <Archive />
        <RightNow />
        <section className="v6-b v6-how">
          <h2>How do I…</h2>
          <ul>{home.resources.map(r => <li key={r.link}><Link to={r.link}>{r.label}</Link></li>)}</ul>
          <Link className="v6-out" to="/neighborhood">All guides</Link>
        </section>
      </div>
    </div>
  )
}
