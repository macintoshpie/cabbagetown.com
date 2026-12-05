import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EventRow, LinkButtons, PostRow, Prose, Section } from '../components/bits'
import { fmtDate, fmtMonth, fmtTime, lastHeld, org, past, postsFor, programs, upcoming, venue } from '../content'
import NotFound from './NotFound'

export default function ProgramPage() {
  const { slug } = useParams()
  const p = programs.find(x => x.slug === slug)
  const [open, setOpen] = useState(false)
  if (!p) return <NotFound />
  const o = org(p.organization)
  const up = upcoming({ program: p.slug })
  const next = up[0]
  const last = lastHeld(p.slug)
  const pastEvents = past({ program: p.slug }).filter(e => e.kind !== 'meeting')
  const updates = postsFor({ program: p.slug })
  const isProject = p.kind === 'project'
  const hero = p.hero || next?.image
  return (
    <article key={slug}>
      {hero && <img className="page-hero" src={hero} alt="" />}
      <h1>{p.name}</h1>
      <p className="lede">{p.summary}</p>

      {isProject ? (
        updates[0] ? (
          <div className="status-box">
            <span className={`status ${p.status}`}>{p.status === 'active' ? 'In progress' : p.status}</span>
            <span>Latest: <Link to={`/posts/${updates[0].slug}`}>{updates[0].title}</Link></span>
          </div>
        ) : <p><span className={`status ${p.status}`}>{p.status === 'active' ? 'In progress' : p.status}</span></p>
      ) : next ? (
        <div className="status-box">
          <strong>Next: {fmtDate(next.start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}{!next.allDay && `, ${fmtTime(next.start)}`}</strong>
          <span>{venue(next.place)?.name ?? next.placeText} · <Link to={`/events/${next.slug}`}>details</Link></span>
        </div>
      ) : (p.usually || last) ? (
        <div className="status-box">
          {p.usually && <strong>{p.usually}</strong>}
          {last && <span>Last held {fmtMonth(last.start.slice(0, 10))}</span>}
        </div>
      ) : null}
      <LinkButtons links={p.links} />
      {o && <p className="muted small">Run by <Link to={`/organizations/${o.slug}`}>{o.name}</Link>{p.partners && <> with {p.partners}</>}</p>}

      {up.length > 1 && <Section title="Coming up"><ul className="event-list">{up.map(e => <EventRow key={e.slug} e={e} />)}</ul></Section>}

      {isProject && updates.length > 0 && (
        <Section title="Updates"><ul className="post-list">{updates.map(u => <PostRow key={u.slug} p={u} />)}</ul></Section>
      )}

      {p.body && (
        <Section title="About">
          <div className={open ? '' : 'clamp'}><Prose html={p.body} className="legacy" /></div>
          {!open && <button className="btn btn-outline" onClick={() => setOpen(true)}>Keep reading</button>}
        </Section>
      )}

      {pastEvents.length > 0 && (
        <details className="year">
          <summary>Past dates <span className="muted small">({pastEvents.length})</span></summary>
          <ul className="event-list compact">{pastEvents.map(e => <EventRow key={e.slug} e={e} />)}</ul>
        </details>
      )}
    </article>
  )
}
