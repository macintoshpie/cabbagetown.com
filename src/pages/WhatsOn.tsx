import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EventRow } from '../components/bits'
import { events, festivals, fmtDate, fmtMonth, home, lastHeld, now, upcoming } from '../content'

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
  const byDay = new Map<string, typeof list>()
  for (const e of list) { const k = e.start.slice(0, 10); if (!byDay.has(k)) byDay.set(k, []); byDay.get(k)!.push(e) }
  return (
    <>
      <h1>Events</h1>
      {home.calendars && home.calendars.length > 0 && (
        <p className="muted">Subscribe in your own calendar: {home.calendars.map((c, i) => <span key={c.url}>{i > 0 && ' · '}<a href={c.url} target="_blank" rel="noreferrer">{c.label}</a></span>)}</p>
      )}
      <div className="toolbar">
        <div className="month-nav">
          <button onClick={() => setMonthOffset(m => (m ?? 0) - 1)} aria-label="Previous month">‹</button>
          <strong>{heading}</strong>
          <button onClick={() => setMonthOffset(m => (m ?? 0) + 1)} aria-label="Next month">›</button>
          {monthOffset !== null && <button className="linkish" onClick={() => setMonthOffset(null)}>upcoming</button>}
        </div>
        <div className="chips">
          {([['org', 'Neighborhood'], ['meeting', 'Meetings'], ['all', 'Everything incl. trivia & clubs']] as const).map(([k, l]) =>
            <button key={k} className={filter === k ? 'active' : ''} onClick={() => setFilter(k)}>{l}</button>)}
        </div>
      </div>
      {byDay.size === 0 && <p className="muted">Nothing listed.</p>}
      {[...byDay.entries()].map(([day, evs]) => (
        <div className="cal-day" key={day}>
          <h3 className="day-head">{fmtDate(day + 'T12:00:00', { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
          <ul className="event-list">{evs.map(e => <EventRow key={e.slug} e={e} showDate={false} />)}</ul>
        </div>
      ))}
      <h2 className="sub">Every year</h2>
      <ul className="yearly">
        {festivals.map(p => {
          const next = upcoming({ program: p.slug })[0]; const last = lastHeld(p.slug)
          return (
            <li key={p.slug}>
              <Link to={`/programs/${p.slug}`}>{p.name}</Link>
              <span className="muted">{next ? `Next: ${fmtDate(next.start, { month: 'long', day: 'numeric' })}` : [p.usually, last && `last held ${fmtMonth(last.start.slice(0, 10))}`].filter(Boolean).join(' · ')}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}
