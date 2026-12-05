import { Link } from 'react-router-dom'
import { EventRow, Section } from '../components/bits'
import { fmtDate, fmtTime, home, nextMeeting, organizations, posts, upcoming, venue, videoLink } from '../content'

const WHO: Record<string, string> = {
  cnia: 'Zoning, permits, licenses, neighborhood business. Everyone who lives here is a member.',
  'cabbagetown-initiative': 'The nonprofit behind the park, the Community Center, the festivals, and public art.',
  hplu: 'Reviews renovation and building projects in the historic district.',
  'transportation-committee': 'Streets, bike lanes, MARTA.',
  'npu-n': "The City's planning unit for this part of Atlanta.",
}

export default function Meetings() {
  const orgs = organizations.filter(o => o.meetingCadence)
  const agenda = posts.find(p => p.kind === 'agenda')
  const docs = posts.filter(p => p.kind === 'report' || p.kind === 'document')
  const meetingsCal = home.calendars?.find(c => c.label === 'Meetings')
  const fresh = agenda && (Date.now() - new Date(agenda.date).getTime()) < 60 * 864e5
  return (
    <>
      <h1>Meetings</h1>
      <table className="meetings">
        <tbody>
          {orgs.map(o => {
            const e = nextMeeting(o.slug); const link = e ? videoLink(e) : o.defaultVideoLink
            return (
              <tr key={o.slug}>
                <th><Link to={`/organizations/${o.slug}`}>{o.name.replace('Cabbagetown/Reynoldstown ', '')}</Link><span>{WHO[o.slug]}</span></th>
                <td>
                  {e ? <><strong>{fmtDate(e.start, { weekday: 'short', month: 'short', day: 'numeric' })}, {fmtTime(e.start)}</strong><span>{venue(e.place)?.name ?? e.placeText}</span></>
                    : <><strong>{o.meetingCadence}</strong><span>Next date not posted</span></>}
                </td>
                <td>{link && <a className="btn btn-small btn-outline" href={link} target="_blank" rel="noreferrer">Join online</a>}{link && link === o.defaultVideoLink && o.videoNote && <span>{o.videoNote}</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p>
        {fresh && agenda ? <><Link to={`/posts/${agenda.slug}`}>{agenda.title}</Link> · </> : null}
        <Link to="/agendas">Past CNIA agendas</Link> · <Link to="/organizations/cnia">CNIA officers</Link> · <Link to="/get-involved">Register to vote at CNIA</Link>{meetingsCal && <> · <a href={meetingsCal.url} target="_blank" rel="noreferrer">Subscribe to the meetings calendar</a></>}
      </p>
      <Section title="Who's who">
        <p>Three volunteer groups run things. <strong><Link to="/organizations/cnia">CNIA</Link></strong> is the civic association. <strong><Link to="/organizations/cabbagetown-initiative">Cabbagetown Initiative</Link></strong> is the nonprofit that runs the park, Community Center, and events. <strong><Link to="/organizations/focc">Friends of Cabbagetown</Link></strong> are its monthly donors.</p>
      </Section>
      {docs.length > 0 && (
        <Section title="Documents">
          <ul className="post-list">
            {docs.map(d => <li key={d.slug} className="post-row"><span className="muted small">{fmtDate(d.date + 'T12:00:00', { month: 'short', year: 'numeric' })}</span><span><Link to={`/posts/${d.slug}`}>{d.title}</Link> <span className="muted small">{organizations.find(o => o.slug === d.organization)?.shortName}</span></span></li>)}
          </ul>
        </Section>
      )}
      <Section title="All upcoming meetings">
        <ul className="event-list">{upcoming({ kind: 'meeting' }).slice(0, 12).map(e => <EventRow key={e.slug} e={e} />)}</ul>
      </Section>
    </>
  )
}
