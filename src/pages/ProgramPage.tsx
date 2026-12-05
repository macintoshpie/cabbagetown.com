import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Zoom from '../components/Zoom'
import { Event, Link as CLink, Post, festivals, fmtDate, fmtMonth, fmtTime, lastHeld, org, past, postDate, postsFor, programHref, programs, upcoming, venue } from '../content'
import NotFound from './NotFound'
import './home.css'
import './home-blocks.css'
import './links.css'
import './detail.css'

/* The parts every place, guide, project and festival page is made of (ContentPage uses them too). */

/** The top block: name, a sentence, the key facts and actions, and the picture as the block's right half. */
export function Top({ tone, kicker, title, summary, hero, children }: { tone: 'plain' | 'brick' | 'green'; kicker?: string; title: string; summary?: string; hero?: string; children?: React.ReactNode }) {
  return (
    <header className={`v6-b dt-top dt-${tone}${hero ? ' has-pic' : ''}`}>
      <div className="dt-words">
        {kicker && <div className="v6-label">{kicker}</div>}
        <h1>{title}</h1>
        {summary && <p className="dt-sum">{summary}</p>}
        {children}
      </div>
      {hero && <Zoom className="dt-pic" src={hero} label={title} />}
    </header>
  )
}

const ORDER: Record<string, number> = { donate: 0, tickets: 1, rsvp: 2, volunteer: 3, apply: 4, join: 5, form: 6, 'video-call': 7, document: 8, buy: 9, newsletter: 10, website: 11 }
/** The page's own links as buttons, the most wanted first; only the first can be the dark one. */
export function Actions({ links, children }: { links: CLink[]; children?: React.ReactNode }) {
  const sorted = (links ?? []).slice().sort((a, b) => (a.primary ? -1 : 0) - (b.primary ? -1 : 0) || (ORDER[a.kind] ?? 99) - (ORDER[b.kind] ?? 99))
  if (!sorted.length && !children) return null
  return (
    <div className="v6-acts dt-acts">
      {sorted.map((l, i) => (
        <a key={l.url + l.label} className={`v6-btn ${i === 0 && (l.kind === 'donate' || l.primary) ? 'v6-ink' : ''}`} href={l.url} target={l.url.startsWith('/') ? undefined : '_blank'} rel="noreferrer" title={l.note}>{l.label}</a>
      ))}
      {children}
    </div>
  )
}

/** The long text from the old site, set as prose. Long ones are cut, with a button for the rest. */
export function Body({ html: raw, hero }: { html: string; hero?: string }) {
  // the old pages often open with the same picture that is now the top block's
  const html = hero ? raw.replace(/<p>(<a [^>]*>)?<img src="([^"]*)"[^>]*>(<\/a>)?<\/p>/, (m, _a, src, _b, at) => (at < 600 && src.split('?')[0] === hero.split('?')[0] ? '' : m)) : raw
  const long = html.length > 6000
  const [open, setOpen] = useState(false)
  return (
    <div className="dt-main">
      <div className={`dt-prose${long && !open ? ' is-shut' : ''}`} dangerouslySetInnerHTML={{ __html: html }} />
      {long && !open && <button className="v6-btn dt-more" onClick={() => setOpen(true)}>Keep reading</button>}
    </div>
  )
}

/** Dated things to come, on green: the date as type, as on the home page. */
export function ComingUp({ title, events, place = true }: { title: string; events: Event[]; place?: boolean }) {
  return (
    <section className="v6-b dt-on">
      <div className="v6-head"><h2>{title}</h2></div>
      <ul className="dt-evs">
        {events.map(e => (
          <li key={e.slug}>
            <Link className="dt-ev" to={`/events/${e.slug}`}>
              <span className="v6-num"><small>{fmtDate(e.start, { month: 'short' })}</small><b>{fmtDate(e.start, { day: 'numeric' })}</b></span>
              <span className="v6-words">
                <span className="v6-t">{e.title}</span>
                <span className="v6-m">{fmtDate(e.start, { weekday: 'long' })}{!e.allDay && ` · ${fmtTime(e.start)}`}{place && (venue(e.place)?.name ?? e.placeText) && ` · ${venue(e.place)?.name ?? e.placeText}`}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A project's updates, newest first: the home page's news list. The first five, then the rest on request. */
function Updates({ list }: { list: Post[] }) {
  const [all, setAll] = useState(false)
  const shown = all ? list : list.slice(0, 5)
  return (
    <section className="v6-b v6-news dt-list">
      <div className="v6-head"><h2>Updates</h2></div>
      <ul>
        {shown.map(u => (
          <li key={u.slug}><Link to={`/posts/${u.slug}`}><small><span>{postDate(u)}</span></small><b>{u.title}</b></Link></li>
        ))}
      </ul>
      {!all && list.length > shown.length && <button className="v6-btn dt-all" onClick={() => setAll(true)}>All {list.length} updates</button>}
    </section>
  )
}

export default function ProgramPage() {
  const { slug } = useParams()
  const p = programs.find(x => x.slug === slug)
  if (!p) return <NotFound />
  const o = org(p.organization)
  const up = upcoming({ program: p.slug })
  const next = up[0]
  const last = lastHeld(p.slug)
  const pastEvents = past({ program: p.slug }).filter(e => e.kind !== 'meeting')
  const updates = postsFor({ program: p.slug })
  const isProject = p.kind === 'project'
  const hero = p.hero || next?.image
  // brick is a project, green is something that happens on dates; a standing thing listed as a place (the mural wall) is beige like the places
  const tone = isProject ? 'brick' : festivals.includes(p) || !programHref(p) ? 'green' : 'plain'
  const side = (
    <>
      {up.length > 1 && <ComingUp title="Coming up" events={up} />}
      {isProject && updates.length > 0 && <Updates list={updates} />}
      {pastEvents.length > 0 && (
        <section className="v6-b v6-news dt-list">
          <details>
            <summary className="v6-head"><h2>Past dates <span className="dt-count">{pastEvents.length}</span></h2></summary>
            <ul>
              {pastEvents.map(e => (
                <li key={e.slug}><Link to={`/events/${e.slug}`}><small><span>{fmtDate(e.start, { month: 'short', day: 'numeric', year: 'numeric' })}</span></small><b>{e.title}</b></Link></li>
              ))}
            </ul>
          </details>
        </section>
      )}
    </>
  )
  const hasSide = up.length > 1 || (isProject && updates.length > 0) || pastEvents.length > 0
  return (
    <div className="hm hv6 pg-detail" key={slug}>
      <Top tone={tone} kicker={isProject ? (p.status === 'active' ? 'In progress' : p.status) : undefined} title={p.name} summary={p.summary} hero={hero}>
        <div className="dt-facts">
          {!isProject && next && (
            <p>
              <Link className="v6-out" to={`/events/${next.slug}`}>Next: {fmtDate(next.start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}{!next.allDay && `, ${fmtTime(next.start)}`}</Link>
              <span>{venue(next.place)?.name ?? next.placeText}</span>
            </p>
          )}
          {!isProject && !next && (p.usually || last) && (
            <p>
              {p.usually && <b>{p.usually}</b>}
              {last && <span>Last held {fmtMonth(last.start.slice(0, 10))}</span>}
            </p>
          )}
          {o && <p><span>Run by <Link className="dt-in" to={`/organizations/${o.slug}`}>{o.name}</Link>{p.partners && <> with {p.partners}</>}</span></p>}
        </div>
        <Actions links={p.links} />
      </Top>

      {(p.body || hasSide) && (
        <div className={`dt-cols${p.body ? '' : ' is-solo'}`}>
          {hasSide && <aside className="dt-side">{side}</aside>}
          {p.body && <Body html={p.body} hero={hero} />}
        </div>
      )}
    </div>
  )
}
