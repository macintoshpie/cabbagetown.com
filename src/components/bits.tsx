import { Link } from 'react-router-dom'
import { Event, Link as CLink, Post, Program, fmtDate, fmtTime, org, program, programHref, venue, videoLink } from '../content'

export function Prose({ html, className = '' }: { html: string; className?: string }) {
  return <div className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}

export function Section({ title, action, children, id }: { title?: string; action?: React.ReactNode; children: React.ReactNode; id?: string }) {
  return (
    <section className="section" id={id}>
      {title && <div className="section-head"><h2>{title}</h2>{action}</div>}
      {children}
    </section>
  )
}

export function Attribution({ organization, programs }: { organization?: string | null; programs?: string[] }) {
  const o = org(organization)
  const ps = ((programs ?? []).map(program).filter(Boolean) as Program[]).filter(p => programHref(p))
  if (!o && !ps.length) return null
  return (
    <span className="attribution">
      {ps.map((p, i) => <span key={p.slug}>{i > 0 && ', '}<Link to={programHref(p)}>{p.name}</Link></span>)}
      {ps.length > 0 && o && ' · '}
      {o && <>hosted by <Link to={`/organizations/${o.slug}`}>{o.shortName}</Link></>}
    </span>
  )
}

export function EventRow({ e, showDate = true }: { e: Event; showDate?: boolean }) {
  const v = venue(e.place)
  return (
    <li className={`event-row ${e.source} ${showDate ? '' : 'no-date'}`}>
      {showDate && (
        <div className="event-date">
          <span className="dow">{fmtDate(e.start, { weekday: 'short' })}</span>
          <span className="day">{fmtDate(e.start, { day: 'numeric' })}</span>
          <span className="mon">{fmtDate(e.start, { month: 'short' })}</span>
        </div>
      )}
      <div className="event-body">
        <Link to={`/events/${e.slug}`} className="event-title">{e.title}</Link>
        <div className="meta">
          {!e.allDay && <span>{fmtTime(e.start)}</span>}
          {(v || e.placeText) && <span>{v ? v.name : e.placeText}</span>}
          <Attribution organization={e.organization} programs={e.programs} />
        </div>
      </div>
    </li>
  )
}

export function MeetingCard({ e, orgSlug }: { e?: Event; orgSlug: string }) {
  const o = org(orgSlug)!
  const v = e ? venue(e.place) : venue(o.defaultPlace)
  const link = e ? videoLink(e) : o.defaultVideoLink
  return (
    <div className="card meeting-card">
      <div className="card-kicker"><Link to={`/organizations/${o.slug}`}>{o.shortName}</Link> · {o.meetingCadence}</div>
      {e ? (
        <>
          <h3><Link to={`/events/${e.slug}`}>{e.title}</Link></h3>
          <div className="big-date">{fmtDate(e.start, { weekday: 'long', month: 'long', day: 'numeric' })}{!e.allDay && <>, {fmtTime(e.start)}</>}</div>
          <div className="meta">{v ? v.name : e.placeText}</div>
        </>
      ) : (
        <>
          <h3>Next {o.shortName} meeting</h3>
          <div className="meta">Not yet on the calendar. Usually {o.meetingCadence}{v ? `, ${v.name}` : ''}.</div>
        </>
      )}
      <div className="card-actions">
        {link && <a className="btn btn-small btn-solid" href={link} target="_blank" rel="noreferrer">Join online</a>}
        {o.slug === 'cnia' && <Link className="btn btn-small btn-outline" to="/agendas">Agenda</Link>}
      </div>
    </div>
  )
}

export function LinkButtons({ links, size = '' }: { links: CLink[]; size?: string }) {
  if (!links?.length) return null
  const order: Record<string, number> = { donate: 0, tickets: 1, rsvp: 2, volunteer: 3, apply: 4, join: 5, form: 6, 'video-call': 7, document: 8, buy: 9, newsletter: 10, website: 11 }
  const sorted = links.slice().sort((a, b) => (a.primary ? -1 : 0) - (b.primary ? -1 : 0) || (order[a.kind] ?? 99) - (order[b.kind] ?? 99))
  return (
    <div className="link-buttons">
      {sorted.map(l => (
        <a key={l.url + l.label} className={`btn ${size} ${l.kind === 'donate' || l.primary ? 'btn-solid' : 'btn-outline'}`} href={l.url} target={l.url.startsWith('/') ? undefined : '_blank'} rel="noreferrer" title={l.note}>
          {l.label}
        </a>
      ))}
    </div>
  )
}

export function PostRow({ p }: { p: Post }) {
  return (
    <li className="post-row">
      <span className="post-date">{fmtDate(p.date, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
      <span>
        <Link to={`/posts/${p.slug}`}>{p.title}</Link>
        {p.attachments?.length > 0 && <span className="muted small"> · {p.attachments.length === 1 ? 'PDF' : `${p.attachments.length} files`}</span>}
      </span>
    </li>
  )
}

export function ProgramCard({ p }: { p: Program }) {
  return (
    <Link to={`/programs/${p.slug}`} className="card program-card">
      <div className="card-kicker">{p.kind === 'project' ? `Project · ${p.status}` : 'Event series'}</div>
      <h3>{p.name}</h3>
      <p>{p.summary}</p>
    </Link>
  )
}
