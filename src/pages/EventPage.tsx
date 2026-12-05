import { Link, useParams } from 'react-router-dom'
import { Prose } from '../components/bits'
import Zoom from '../components/Zoom'
import { Event, Program, events, fmtDate, fmtTime, now, org, postsFor, program, programHref, venue, videoLink, videoNote } from '../content'
import NotFound from './NotFound'
import './home.css'
import './home-blocks.css'
import './links.css'
import './events.css'

const ymd = (iso: string) => fmtDate(iso, { year: 'numeric', month: '2-digit', day: '2-digit' })
// the old site's placeholder pictures have no file name: those events have no poster
const poster = (e: Event) => (e.image && !/\/\?format=/.test(e.image) ? e.image : '')

/** A calendar file for one event, as a link the browser downloads. */
function icsHref(e: Event, where: string) {
  const t = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d+/g, '')
  const esc = (x: string) => x.replace(/([,;\\])/g, '\\$1')
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//cabbagetown.com//EN', 'BEGIN:VEVENT', `UID:${e.slug}@cabbagetown.com`,
    `DTSTAMP:${t(e.start)}`, `DTSTART:${t(e.start)}`, `DTEND:${t(e.end)}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(where)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)
}

export default function EventPage() {
  const { slug } = useParams()
  const e = events.find(x => x.slug === slug)
  if (!e) return <NotFound />
  const v = venue(e.place)
  const host = org(e.organization)
  const series = (e.programs.map(program).filter(Boolean) as Program[]).filter(p => programHref(p))
  const agenda = postsFor({ kind: 'agenda' }).find(p => p.event === e.slug)
  const ahead = new Date(e.end).getTime() >= now().getTime()
  const today = ymd(e.start) === ymd(now().toISOString())
  const lastDay = ymd(e.end) !== ymd(e.start) && e.allDay
  // a group's usual video link belongs to its meetings, not to its bingo nights
  const join = ahead && (e.kind === 'meeting' || e.links.some(l => l.kind === 'video-call')) ? videoLink(e) : ''
  const links = e.links.filter(l => l.url !== join)
  const img = poster(e)
  // old listings often repeat the poster inside their text: it is already beside the facts
  const file = img.split('?')[0].split('/').pop() ?? ''
  const description = file ? e.description.replace(/<img[^>]*>/g, tag => (tag.includes(file) ? '' : tag)).replace(/<p>\s*<\/p>/g, '').trim() : e.description
  return (
    <article className={`hm hv6 pg-events ev-page ${img ? 'has-poster' : ''} ${description ? 'has-desc' : ''}`}>
      <section className={`v6-b ev-facts ${today ? 'is-today' : ''}`}>
        <header className="ev-top">
          <span className="v6-num"><small>{fmtDate(e.start, { month: 'short' })}</small><b>{fmtDate(e.start, { day: 'numeric' })}</b></span>
          <h1>{e.title}</h1>
        </header>
        <div className="ev-lines">
          <p className="ev-when">
            {today && <><b>Today</b> · </>}
            {fmtDate(e.start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            {lastDay && ` to ${fmtDate(e.end, { weekday: 'long', month: 'long', day: 'numeric' })}`}
            {!e.allDay && <> · {fmtTime(e.start)}{e.end !== e.start && ` to ${fmtTime(e.end)}`}</>}
          </p>
          {(v || e.placeText) && (
            <p>
              {v ? (v.page ? <Link className="v6-out" to={`/neighborhood/${v.page}`}>{v.name}</Link> : v.name) : e.placeText}
              {v?.address && <span className="ev-soft ev-addr">{' · '}{v.address}</span>}
            </p>
          )}
          {(series.length > 0 || host || e.source === 'community') && (
            <p className="ev-who">
              {series.map(p => <Link key={p.slug} className="v6-out" to={programHref(p)}>{p.name}</Link>)}
              {host && <span>hosted by <Link className="v6-out" to={`/organizations/${host.slug}`}>{host.shortName}</Link></span>}
              {e.source === 'community' && <span>community listing</span>}
            </p>
          )}
          {join && videoNote(e) && <p>{videoNote(e)}</p>}
          {agenda && <p>Agenda for this meeting: <Link className="v6-out" to={`/posts/${agenda.slug}`}>{agenda.title}</Link></p>}
        </div>
        <div className="v6-acts ev-acts">
          {join && <a className="v6-btn v6-primary" href={join} target="_blank" rel="noreferrer">Join online</a>}
          {ahead && <a className="v6-btn" href={icsHref(e, v?.name ?? e.placeText)} download={`${e.slug}.ics`}>Add to calendar</a>}
          {links.map(l => <a key={l.url + l.label} className="v6-btn" href={l.url} target={l.url.startsWith('/') ? undefined : '_blank'} rel="noreferrer" title={l.note}>{l.label}</a>)}
          <Link className="v6-out" to="/events">Full calendar</Link>
        </div>
      </section>
      {img && <Zoom className="ev-poster" src={img} label={`${e.title} poster`} />}
      {description && (
        <section className="v6-b ev-desc">
          <Prose html={description} className="ev-prose" />
        </section>
      )}
      <p className="ev-source">Source: <a className="v6-out" href={e.sourceUrl} target="_blank" rel="noreferrer">cabbagetown.com calendar</a></p>
    </article>
  )
}
