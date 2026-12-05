import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Event, events, festivals, fmtDate, fmtMonth, fmtTime, home, lastHeld, now, org, upcoming, venue } from '../content'
import './home.css'
import './home-blocks.css'
import './links.css'
import './events.css'

const FILTERS = [['org', 'Neighborhood'], ['meeting', 'Meetings'], ['all', 'Everything incl. trivia & clubs']] as const
const ymd = (iso: string) => fmtDate(iso, { year: 'numeric', month: '2-digit', day: '2-digit' })
// the old site's placeholder pictures have no file name: those events have no poster
const poster = (e: Event) => (e.kind !== 'meeting' && e.image && !/\/\?format=/.test(e.image) ? e.image.replace('1000w', '500w') : '')

// One event: the date as type, what and when, where and who. The whole row opens the event's page.
function Row({ e, today }: { e: Event; today: boolean }) {
  const place = venue(e.place)?.name ?? e.placeText
  const host = org(e.organization)?.shortName
  const lastDay = ymd(e.end) !== ymd(e.start) && e.allDay ? fmtDate(e.end, { weekday: 'long' }) : ''
  const img = poster(e)
  return (
    <li className={today ? 'is-today' : ''}>
      <Link className="ev-row" to={`/events/${e.slug}`}>
        <span className="v6-num"><small>{fmtDate(e.start, { month: 'short' })}</small><b>{fmtDate(e.start, { day: 'numeric' })}</b></span>
        <span className="ev-words">
          <span className="ev-t">{e.title}</span>
          <span className="ev-m">
            <span>{today ? <b>Today</b> : fmtDate(e.start, { weekday: 'long' })}{lastDay && ` to ${lastDay}`} · {e.allDay ? 'All day' : fmtTime(e.start)}</span>
            {(place || host) && <span>{[place, host].filter(Boolean).join(' · ')}</span>}
          </span>
        </span>
        {img && <img className="ev-thumb" src={img} alt="" loading="lazy" />}
        <span className="ev-go" aria-hidden />
      </Link>
    </li>
  )
}

export default function WhatsOn() {
  const [filter, setFilter] = useState<'all' | 'org' | 'meeting'>('org')
  const [monthOffset, setMonthOffset] = useState<number | null>(null)
  const base = now()
  let list: typeof events
  let heading: string
  if (monthOffset === null) {
    const horizon = new Date(base.getFullYear(), base.getMonth() + 3, 1).toISOString()
    list = upcoming().filter(e => e.start < horizon); heading = 'Upcoming'
  } else {
    const first = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1)
    const next = new Date(first.getFullYear(), first.getMonth() + 1, 1)
    list = events.filter(e => e.start >= first.toISOString() && e.start < next.toISOString())
    heading = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }
  if (filter === 'org') list = list.filter(e => e.source === 'org')
  if (filter === 'meeting') list = list.filter(e => e.kind === 'meeting')
  const todayYmd = ymd(base.toISOString())
  return (
    <div className="hm hv6 pg-events">
      <div className="ev-stage">
        <section className="v6-b ev-cal">
          <header className="ev-head">
            <h1>Events</h1>
            <div className="ev-chips">
              {FILTERS.map(([k, l]) => <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>)}
            </div>
          </header>
          <div className="ev-nav">
            <h2>{heading}</h2>
            {monthOffset !== null && <button className="ev-reset" onClick={() => setMonthOffset(null)}>Upcoming</button>}
            <div className="ev-arrows">
              <button onClick={() => setMonthOffset(m => (m ?? 0) - 1)} aria-label="Previous month">←</button>
              <button onClick={() => setMonthOffset(m => (m ?? 0) + 1)} aria-label="Next month">→</button>
            </div>
          </div>
          {list.length === 0 && <p className="ev-none">Nothing listed.</p>}
          {list.length > 0 && <ul className="ev-list">{list.map(e => <Row key={e.slug} e={e} today={ymd(e.start) === todayYmd} />)}</ul>}
        </section>

        <div className="ev-side">
          {home.calendars && home.calendars.length > 0 && (
            <section className="v6-b ev-sub">
              <h2>Subscribe in your own calendar</h2>
              <div className="v6-acts">
                {home.calendars.map(c => <a key={c.url} className="v6-btn" href={c.url} target="_blank" rel="noreferrer">{c.label}</a>)}
              </div>
            </section>
          )}
          <section className="v6-b ev-yearly">
            <h2>Every year</h2>
            <ul>
              {festivals.map(p => {
                const next = upcoming({ program: p.slug })[0]; const last = lastHeld(p.slug)
                return (
                  <li key={p.slug}>
                    <Link to={`/programs/${p.slug}`}>
                      <b>{p.name}</b>
                      <small>{next ? `Next: ${fmtDate(next.start, { month: 'long', day: 'numeric' })}` : <>{p.usually && <span>{p.usually}</span>}{last && <span>last held {fmtMonth(last.start.slice(0, 10))}</span>}</>}</small>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
