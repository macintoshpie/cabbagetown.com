import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Event, fmtDate, fmtMonth, fmtTime, home, news, now, organizations, page, postDate, posts, program, programHref, programs, upcoming, venue, videoLink, videoNote,
} from '../content'
import Zoom from '../components/Zoom'
import './home.css'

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
  // the card has room for four lines: the description gets whatever the place doesn't use
  const facts = useRef<HTMLDivElement>(null)
  const [placeLines, setPlaceLines] = useState(1)
  useEffect(() => {
    const el = facts.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () => setPlaceLines(el.offsetHeight > parseFloat(getComputedStyle(el).lineHeight) * 1.5 ? 2 : 1)
    const ro = new ResizeObserver(measure); ro.observe(el); measure()
    return () => ro.disconnect()
  }, [])
  // Only the first sentence: the rest of the old site's text is on the event page.
  const first = (plain(e.description).match(/^.{12,140}?[.!?](?=\s|$)/) ?? [''])[0]
  const img = poster(e)
  const join = e.kind === 'meeting' ? videoLink(e) : ''
  const host = organizations.find(o => o.slug === e.organization)
  const extra = (join && daysAway(e.start) === 0 && videoNote(e)) || first || (join && daysAway(e.start) > 0 ? 'You can join online on the day.' : '')
  return (
    <div className="hm-detail">
      <div className="hm-detail-main">
        <div>
          <div className="hm-facts" ref={facts}>{where(e)}{host && ` · ${host.shortName}`}</div>
          {/* one extra line, so every open card is the same height: what you need to get in today, else the description, else that you can join online */}
          {extra && <p className="hm-desc" style={{ WebkitLineClamp: 4 - placeLines }}>{extra}</p>}
        </div>
        {img && <Zoom src={img} label={`${e.title} poster`} />}
      </div>
      <div className="hm-detail-acts">
        {join && daysAway(e.start) === 0 && <a className="hm-primary" href={join} target="_blank" rel="noreferrer">Join online</a>}
        <Link to={`/events/${e.slug}`}>Full details</Link>
        {/* not on the day itself: by then it is today, and Join online takes its place */}
        {daysAway(e.start) > 0 && <a href={icsHref(e)} download={`${e.slug}.ics`}>Add to calendar</a>}
      </div>
    </div>
  )
}

// One list. The row itself grows into the card: its name gets bigger and the detail unfolds under it.
// One item is open at a time; the next thing is open to begin with.
// The dark fill is kept for today, so a dark row means something is on now.
function WhatsOn() {
  const list = upcoming().slice(0, 4)
  const [open, setOpen] = useState(0)
  return (
    <section className="hm-obj hm-cal">
      <h2 className="hm-title">Coming up</h2>
      <div className="hm-body">
        {!list.length && <p className="hm-none">Nothing on the calendar right now.</p>}
        <ul className="hm-events">
          {list.map((e, k) => {
            const today = daysAway(e.start) === 0
            return (
              <li key={e.slug} className={`${k === open ? 'hm-open' : ''} ${today ? 'hm-today' : ''}`}>
                <button className="hm-row" aria-expanded={k === open} onClick={() => setOpen(k)}>
                  <span className="hm-day"><small>{fmtDate(e.start, { month: 'short' })}</small><b>{fmtDate(e.start, { day: 'numeric' })}</b></span>
                  <span>
                    {today && <span className="hm-far">{todayWord(e)}</span>}
                    <span className="hm-t">{e.title}</span>
                    {/* one time line in both states; opening only adds the end time */}
                    <span className="hm-m">{dayWords(e)} · {e.allDay ? 'All day' : <>{fmtTime(e.start)}<span className="hm-to"> to {fmtTime(e.end)}</span></>}</span>
                  </span>
                  <span className="hm-chev" aria-hidden>›</span>
                </button>
                <div className="hm-more" aria-hidden={k !== open}><div><EventDetail e={e} /></div></div>
                {/* wide screens: the poster is the card's right half, as tall as the card */}
                {poster(e) && <Zoom className="hm-poster" src={poster(e)} label={`${e.title} poster`} />}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="hm-edge"><Link to="/events">Full calendar <span>→</span></Link></div>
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

// The cover is the block. This month's issue is in front; the one from 20 years ago peeks out behind it.
// Tapping the cover in front opens it; tapping the one behind brings it forward. Same rule as the archive stack.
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
    <section className="hm-obj hm-paper">
      <h2 className="hm-title">Cabbagetown Neighbor</h2>
      <div className="hm-body">
        <div className="hm-paper-row">
          <div className="hm-covers">
            {old && (
              <a className={`hm-cover hm-old ${oldFront ? '' : 'hm-back'}`} href={pdf(old)} target="_blank" rel="noreferrer"
                aria-label={oldFront ? `Read ${old.title}` : `Show the ${old.date.slice(0, 4)} issue`} onClick={pick(true)}><Cover slug={old.slug} year={old.date.slice(0, 4)} /></a>
            )}
            <a className={`hm-cover ${oldFront ? 'hm-back' : ''}`} href={pdf(current)} target="_blank" rel="noreferrer"
              aria-label={oldFront ? "Show this month's issue" : `Read ${current.title}`} onClick={pick(false)}><Cover slug={current.slug} /></a>
          </div>
          <div className="hm-paper-words">
            <div className="hm-paper-title">{fmtMonth(shown.date)}</div>
            <div className="hm-paper-sub">{shown !== current ? `${years} years ago` : current.date.slice(0, 7) === now().toISOString().slice(0, 7) ? 'This month' : 'Latest issue'}</div>
            <a className="hm-read" href={pdf(shown)} target="_blank" rel="noreferrer">Read it</a>
          </div>
        </div>
      </div>
      <div className="hm-edge"><Link to="/newspaper">Every issue <span>→</span></Link></div>
    </section>
  )
}

function Arrows({ label, onLeft, onRight }: { label: string; onLeft: () => void; onRight: () => void }) {
  return (
    <div className="hm-time">
      <span className="hm-pos">{label}</span>
      <button aria-label="Previous" onClick={onLeft}>←</button>
      <button aria-label="Next" onClick={onRight}>→</button>
    </div>
  )
}

// A stack of prints. Next sends the top print out to the right and round to the back; previous is the same move run backwards.
// The index changes on the tap itself, so the caption, count and link never wait for the motion, and fast taps just overlap.
const STACK = ['rotate(-1.5deg)', 'rotate(2.5deg) translate(8px, 5px)', 'rotate(-4deg) translate(-6px, 7px)', 'rotate(-4deg) translate(-6px, 7px)'] // matches .hm-print[data-pos] in home.css
function Archive() {
  const items = home.archive.map(a => ({ ...a, image: resolveImage(a.image) })).filter(a => a.image)
  const n = items.length
  const [i, setI] = useState(0)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  if (!n) return null
  const go = (dir: 1 | -1) => {
    const next = wrap(i + dir, n)
    const el = cards.current[dir === 1 ? i : next] // the print that travels between the top and the back
    if (el?.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Two halves: out to the side, then back in. Which print is on top is set as a plain style between the halves,
      // not animated: phones run the movement on the graphics chip and can apply an animated stacking order late.
      const top = STACK[0], back = STACK[Math.min(n - 1, 3)], out = 'translateX(104%) rotate(10deg)'
      const [from, to, zOut] = dir === 1 ? [top, back, '9'] : [back, top, '0']
      el.getAnimations().forEach(a => a.cancel())
      el.style.zIndex = zOut
      el.animate([{ transform: from }, { transform: out }], { duration: 130, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.then(a => {
        el.style.zIndex = ''
        el.animate([{ transform: out }, { transform: to }], { duration: 130, easing: 'cubic-bezier(0,0,.3,1)' })
        a.cancel()
      }).catch(() => { el.style.zIndex = '' })
    }
    setI(next)
  }
  return (
    <section className="hm-obj hm-archive">
      <h2 className="hm-title">Photos</h2>
      <div className="hm-body">
        <div className="hm-stack" onClick={() => go(1)}>
          {items.map((a, k) => (
            <div key={a.image} ref={el => { cards.current[k] = el }} className="hm-print" data-pos={Math.min(wrap(k - i, n), 3)}>
              <img src={a.image} alt="" />
            </div>
          ))}
        </div>
        <p className="hm-cap">{items[i].caption}</p>
        <Arrows label={`${i + 1} of ${n}`} onLeft={() => go(-1)} onRight={() => go(1)} />
      </div>
      <div className="hm-edge"><Link to={items[i].link}>{items[i].linkLabel} <span>→</span></Link></div>
    </section>
  )
}


// News: the newest updates from any group, from the last year. At most three per project, so a weekly log can't fill the block.
// Rows are built like the calendar's: a square on the left (here a picture), then a small label, the title, and a line of text.
function News() {
  const yearAgo = new Date(now().getTime() - 365 * 864e5).toISOString().slice(0, 10)
  const seen: Record<string, number> = {}
  const list = news.filter(p => p.date >= yearAgo).filter(p => { const k = p.programs[0] ?? p.slug; seen[k] = (seen[k] ?? 0) + 1; return seen[k] <= 3 }).slice(0, 5)
  if (!list.length) return null
  return (
    <section className="hm-obj hm-news">
      <h2 className="hm-title">News</h2>
      <ul className="hm-body">
        {list.map(p => {
          const about = programs.find(x => x.slug === p.programs[0])
          // the short name people say: "Amphitheatre", "Playscapes"
          const from = about ? about.slug.replace(/-/g, ' ') : organizations.find(o => o.slug === p.organization)?.shortName
          const img = p.image || about?.hero
          const text = plain(p.body)
          return (
            <li key={p.slug}>
              <Link to={`/posts/${p.slug}`}>
                {img ? <img src={img.replace('1000w', '300w')} alt="" /> : <i />}
                <span>
                  <small>{postDate(p, { month: 'short', day: 'numeric' })}{from && ` · ${from}`}</small>
                  <b>{p.title}</b>
                  {/* a short update is shown as it is; a long one has its title */}
                  {text.length <= 240 && <span className="hm-news-text">{text}</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <div className="hm-edge"><Link to="/news">All news <span>→</span></Link></div>
    </section>
  )
}

// A project under way, as a status: what it is, when it was last updated, and two things to do.
// Shown only while the project has had an update in the last 60 days. Week-by-week history is on its page.
function RightNow() {
  // Every project that is under way, however long since it last posted. Real projects go quiet for months.
  const list = programs.filter(x => x.kind === 'project' && x.status === 'active')
  if (!list.length) return null
  return (
    <section className="hm-obj hm-now">
      <h2 className="hm-title">In the works</h2>
      <ul className="hm-body">
        {list.map(p => {
          const latest = posts.find(u => u.programs.includes(p.slug)) // newest first
          const give = p.links.find(l => l.kind === 'donate' && /^https?:/.test(l.url))
          return (
            <li key={p.slug}>
              {p.hero && <img src={p.hero.replace('1000w', '500w')} alt="" />}
              <div>
                <h3><Link to={programHref(p)}>{p.name}</Link></h3>
                <p>{p.summary}</p>
                <div className="hm-now-acts">
                  {latest
                    ? <Link to={`/posts/${latest.slug}`}>Latest update · {postDate(latest, { month: 'short', day: 'numeric' })}</Link>
                    : <Link to={programHref(p)}>About the project</Link>}
                  {give && <a className="hm-give" href={give.url} target="_blank" rel="noreferrer">Donate</a>}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="hm-edge"><Link to="/neighborhood">The neighborhood <span>→</span></Link></div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="hm">
      <h1 className="sr-only">Cabbagetown</h1>
      <div className="hm-stage">
        <WhatsOn />
        <Paper />
        <News />
        <Archive />
        <RightNow />
        <section className="hm-obj hm-how">
          <h2 className="hm-title">How do I…</h2>
          <div className="hm-body">
            <ul>{home.resources.map(r => <li key={r.link}><Link to={r.link}>{r.label} <span>→</span></Link></li>)}</ul>
          </div>
          <div className="hm-edge"><Link to="/neighborhood">All guides <span>→</span></Link></div>
        </section>
      </div>

    </div>
  )
}
