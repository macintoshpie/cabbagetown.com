import { Link } from 'react-router-dom'
import { Event, fmtDate, fmtTime, home, now, organizations, posts, upcoming, venue, videoLink, videoNote } from '../content'
import { PostList } from './News'
import './home.css'
import './home-blocks.css'
import './links.css'
import './sections.css'

const WHO: Record<string, string> = {
  cnia: 'Zoning, permits, licenses, neighborhood business. Everyone who lives here is a member.',
  'cabbagetown-initiative': 'The nonprofit behind the park, the Community Center, the festivals, and public art.',
  focc: "Cabbagetown Initiative's monthly donors.",
  hplu: 'Reviews renovation and building projects in the historic district.',
  'transportation-committee': 'Streets, bike lanes, MARTA.',
  'npu-n': "The City's planning unit for this part of Atlanta.",
}

const ymd = (iso: string) => fmtDate(iso, { year: 'numeric', month: '2-digit', day: '2-digit' })
const daysAway = (iso: string) => {
  const d = (x: string) => { const [m, dd, y] = ymd(x).split('/').map(Number); return Date.UTC(y, m - 1, dd) }
  return Math.round((d(iso) - d(now().toISOString())) / 864e5)
}
/** The day in words, as on the home page: "Tonight", "Tomorrow", "This Monday", or just the weekday. */
const dayWords = (e: Event) => {
  const n = daysAway(e.start), day = fmtDate(e.start, { weekday: 'long' }), t = fmtTime(e.start)
  if (n === 0) return /PM/.test(t) && Number(t.split(/[: ]/)[0]) % 12 >= 5 ? 'Tonight' : 'Today'
  return n === 1 ? 'Tomorrow' : n > 1 && n < 7 ? `This ${day}` : day
}

/** One meeting in the calendar's language: the date as type, its name, when and where, and the way in. */
export function MeetingRow({ e, next, join: canJoin = true }: { e: Event; next?: boolean; join?: boolean }) {
  const today = daysAway(e.start) === 0
  const join = canJoin ? videoLink(e) : '', note = join && videoNote(e)
  const place = venue(e.place)?.name ?? e.placeText
  return (
    <li className={`sc-meet ${next ? 'is-next' : ''} ${next && today ? 'is-today' : ''}`}>
      <span className="v6-num"><small>{fmtDate(e.start, { month: 'short' })}</small><b>{fmtDate(e.start, { day: 'numeric' })}</b></span>
      <div>
        <h3 className="sc-meet-t"><Link className="sc-go" to={`/events/${e.slug}`}>{e.title}</Link></h3>
        <div className="sc-meet-m">{today ? <b>{dayWords(e)}</b> : dayWords(e)}{!e.allDay && <> · {fmtTime(e.start)}</>}{place && <> · {place}</>}</div>
        {note && <div className="sc-note">{note}</div>}
      </div>
      {join && (
        <div className="sc-meet-join">
          <a className="v6-btn" href={join} target="_blank" rel="noreferrer">Join online</a>
        </div>
      )}
    </li>
  )
}

export default function Meetings() {
  const groups = organizations.filter(o => o.meetingCadence || o.slug === 'focc')
  const agenda = posts.find(p => p.kind === 'agenda')
  const fresh = agenda && (Date.now() - new Date(agenda.date).getTime()) < 60 * 864e5
  const docs = [...(fresh && agenda ? [agenda] : []), ...posts.filter(p => p.kind === 'report' || p.kind === 'document')]
  const meetingsCal = home.calendars?.find(c => c.label === 'Meetings')
  const list = upcoming({ kind: 'meeting' }).slice(0, 12)
  return (
    <div className="hm hv6 pg-sec">
      <h1 className="sc-title">Meetings</h1>
      <div className="v6-stage">
        <section className="v6-b sc-green sc-cal sc-w8">
          <h2 className="sr-only">All upcoming meetings</h2>
          {!list.length && <p className="v6-none">Next date not posted</p>}
          <ul className="sc-meets">{list.map((e, k) => <MeetingRow key={e.slug} e={e} next={k === 0} />)}</ul>
          <div className="sc-foot">
            {meetingsCal && <a className="v6-out" href={meetingsCal.url} target="_blank" rel="noreferrer">Subscribe to the meetings calendar</a>}
            <Link className="v6-out" to="/get-involved">Register to vote at CNIA</Link>
          </div>
        </section>

        <section className="v6-b sc-plain sc-listblock sc-w4">
          <div className="v6-head"><h2>Documents</h2></div>
          <PostList list={docs} year />
          <div className="sc-foot"><Link className="v6-out" to="/agendas">Past CNIA agendas</Link></div>
        </section>

        <section className="v6-b sc-plain sc-listblock sc-w12">
          <div className="v6-head"><h2>Who's who</h2></div>
          <ul className="sc-list is-wide sc-who">
            {groups.map(o => (
              <li key={o.slug}>
                <Link to={`/organizations/${o.slug}`}>
                  {o.meetingCadence && <small>{o.meetingCadence}</small>}
                  <b>{o.name.replace('Cabbagetown/Reynoldstown ', '')}</b>
                  {WHO[o.slug] && <i>{WHO[o.slug]}</i>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
