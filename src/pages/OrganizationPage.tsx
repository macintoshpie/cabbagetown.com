import { Link, useParams } from 'react-router-dom'
import { fmtDate, nextMeeting, organizations, programHref, past, postsFor, programs, upcoming, venue } from '../content'
import { MeetingRow } from './Meetings'
import { PostList } from './News'
import NotFound from './NotFound'
import './home.css'
import './home-blocks.css'
import './links.css'
import './sections.css'

const ORDER: Record<string, number> = { donate: 0, tickets: 1, rsvp: 2, volunteer: 3, apply: 4, join: 5, form: 6, 'video-call': 7, document: 8, buy: 9, newsletter: 10, website: 11 }

export default function OrganizationPage() {
  const { slug } = useParams()
  const o = organizations.find(x => x.slug === slug)
  if (!o) return <NotFound />
  const parent = organizations.find(x => x.slug === o.parent)
  const children = organizations.filter(x => x.parent === o.slug)
  const up = upcoming({ organization: o.slug }).filter(e => e.kind !== 'meeting').slice(0, 6)
  const pastMeetings = past({ organization: o.slug, kind: 'meeting' }).slice(0, 6)
  const myPrograms = programs.filter(p => p.organization === o.slug)
  const recentPosts = postsFor({ organization: o.slug }).filter(p => p.kind !== 'issue').slice(0, 8)
  const links = o.links.slice().sort((a, b) => (a.primary ? -1 : 0) - (b.primary ? -1 : 0) || (ORDER[a.kind] ?? 99) - (ORDER[b.kind] ?? 99))
  const next = nextMeeting(o.slug), usual = venue(o.defaultPlace)

  // the blocks after the first row pair up; an odd one out takes the full width
  const rest: ((w: string) => React.ReactNode)[] = []
  if (children.length > 0) rest.push(w => (
    <section key="committees" className={`v6-b sc-plain sc-listblock ${w}`}>
      <div className="v6-head"><h2>Committees</h2></div>
      <ul className="sc-list">{children.map(c => <li key={c.slug}><Link to={`/organizations/${c.slug}`}>{c.meetingCadence && <small>{c.meetingCadence}</small>}<b>{c.name}</b></Link></li>)}</ul>
    </section>
  ))
  if (myPrograms.length > 0) rest.push(w => (
    <section key="programs" className={`v6-b sc-plain sc-listblock ${w}`}>
      <div className="v6-head"><h2>Events and projects</h2></div>
      <ul className="sc-list">{myPrograms.map(p => <li key={p.slug}>{programHref(p) ? <Link to={programHref(p)}><b>{p.name}</b></Link> : <span className="sc-list-plain"><b>{p.name}</b></span>}</li>)}</ul>
    </section>
  ))
  if (up.length > 0) rest.push(w => (
    <section key="up" className={`v6-b sc-green sc-cal ${w}`}>
      <div className="v6-head"><h2>Coming up</h2></div>
      <ul className="sc-meets">{up.map(e => <MeetingRow key={e.slug} e={e} join={false} />)}</ul>
    </section>
  ))
  if (recentPosts.length > 0) rest.push(w => (
    <section key="posts" className={`v6-b sc-plain sc-listblock ${w}`}>
      <div className="v6-head"><h2>Recent posts</h2>{o.slug === 'cnia' && <Link className="v6-out" to="/agendas">All agendas</Link>}</div>
      <PostList list={recentPosts} year subject={false} />
    </section>
  ))

  return (
    <div className="hm hv6 pg-sec">
      <div className="sc-kicker">{parent && o.kind === 'committee' ? <>Committee of <Link to={`/organizations/${parent.slug}`}>{parent.shortName}</Link></> : o.kind}</div>
      <h1 className="sc-title">{o.name}</h1>
      {o.blurb && <p className="sc-lede">{o.blurb}</p>}
      {links.length > 0 && (
        <div className="v6-acts sc-toplinks">
          {links.map(l => l.url.startsWith('/')
            ? <Link key={l.url + l.label} className="v6-btn" to={l.url} title={l.note}>{l.label}</Link>
            : <a key={l.url + l.label} className={`v6-btn ${l.kind === 'donate' || l.primary ? 'v6-ink' : ''}`} href={l.url} target="_blank" rel="noreferrer" title={l.note}>{l.label}</a>)}
        </div>
      )}

      <div className="v6-stage">
        {o.meetingCadence && (
          <section className={`v6-b sc-green sc-cal ${o.roles.length > 0 ? 'sc-w7' : 'sc-w12'}`}>
            <div className="v6-head"><h2>Meetings</h2>{o.slug === 'cnia' && <Link className="v6-out" to="/agendas">Agenda</Link>}</div>
            {next
              ? <ul className="sc-meets"><MeetingRow e={next} next /></ul>
              : <p className="v6-none">Not yet on the calendar. Usually {o.meetingCadence}{usual ? `, ${usual.name}` : ''}.</p>}
            {pastMeetings.length > 0 && (
              <div className="sc-pastmeet">
                <h3 className="v6-label">Recent meetings</h3>
                <ul className="sc-list">{pastMeetings.map(e => (
                  <li key={e.slug}><Link to={`/events/${e.slug}`}><small>{fmtDate(e.start, { month: 'short', day: 'numeric', year: 'numeric' })}</small><b>{e.title}</b></Link></li>
                ))}</ul>
              </div>
            )}
          </section>
        )}

        {o.roles.length > 0 && (
          <section className={`v6-b sc-plain ${o.meetingCadence ? 'sc-w5' : 'sc-w12'}`}>
            <div className="v6-head"><h2>Officers and chairs</h2></div>
            <ul className="sc-roles">
              {o.roles.map(r => <li key={r.role + r.person}><small>{r.role}</small><b>{r.person}</b>{r.email && <a href={`mailto:${r.email}`}>{r.email}</a>}</li>)}
            </ul>
          </section>
        )}

        {rest.map((block, k) => block(rest.length % 2 && k === rest.length - 1 ? 'sc-w12' : 'sc-w6'))}
      </div>
    </div>
  )
}
