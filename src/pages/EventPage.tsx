import { Link, useParams } from 'react-router-dom'
import { Attribution, LinkButtons, Prose } from '../components/bits'
import { events, fmtDate, fmtTime, postsFor, venue, videoLink, videoNote } from '../content'
import NotFound from './NotFound'

export default function EventPage() {
  const { slug } = useParams()
  const e = events.find(x => x.slug === slug)
  if (!e) return <NotFound />
  const v = venue(e.place)
  const agenda = postsFor({ kind: 'agenda' }).find(p => p.event === e.slug)
  const vlink = videoLink(e)
  const links = e.links.slice()
  if (vlink && !links.some(l => l.kind === 'video-call')) links.unshift({ label: 'Join online', url: vlink, kind: 'video-call' })
  return (
    <article className="event-page">
      <div className="kicker"><Attribution organization={e.organization} programs={e.programs} />{e.source === 'community' && <span className="pill">community listing</span>}</div>
      <h1>{e.title}</h1>
      <div className="big-date">
        {fmtDate(e.start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        {!e.allDay && <> · {fmtTime(e.start)}{e.end !== e.start && ` to ${fmtTime(e.end)}`}</>}
      </div>
      {(v || e.placeText) && <div className="meta">{v ? (v.page ? <Link to={`/neighborhood/${v.page}`}>{v.name}</Link> : v.name) : e.placeText}{v?.address && <span className="muted"> · {v.address}</span>}</div>}
      <LinkButtons links={links} />
      {videoNote(e) && <p className="muted small">{videoNote(e)}</p>}
      {agenda && <p className="callout">Agenda for this meeting: <Link to={`/posts/${agenda.slug}`}>{agenda.title}</Link></p>}
      <div className="event-layout">
        {e.image && <img className="event-image" src={e.image} alt="" />}
        {e.description && <Prose html={e.description} />}
      </div>
      <p className="muted small">Source: <a href={e.sourceUrl} target="_blank" rel="noreferrer">cabbagetown.com calendar</a></p>
    </article>
  )
}
