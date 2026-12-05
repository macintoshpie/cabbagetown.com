import { Link, useParams } from 'react-router-dom'
import { EventRow, LinkButtons, MeetingCard, PostRow, Section } from '../components/bits'
import { nextMeeting, organizations, programHref, past, postsFor, programs, upcoming } from '../content'
import NotFound from './NotFound'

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
  return (
    <article>
      <div className="kicker">{parent ? <>Committee of <Link to={`/organizations/${parent.slug}`}>{parent.shortName}</Link></> : o.kind}</div>
      <h1>{o.name}</h1>
      <p className="lede">{o.blurb}</p>
      <LinkButtons links={o.links} />

      {o.meetingCadence && (
        <Section title="Meetings">
          <div className="card-grid two">
            <MeetingCard orgSlug={o.slug} e={nextMeeting(o.slug)} />
            {pastMeetings.length > 0 && (
              <div className="card">
                <div className="card-kicker">Recent meetings</div>
                <ul className="plain-list small">{pastMeetings.map(e => <li key={e.slug}><Link to={`/events/${e.slug}`}>{e.title}</Link> <span className="muted">{e.start.slice(0, 10)}</span></li>)}</ul>
              </div>
            )}
          </div>
        </Section>
      )}

      {o.roles.length > 0 && (
        <Section title="Officers and chairs">
          <table className="roles">
            <tbody>
              {o.roles.map(r => <tr key={r.role + r.person}><th>{r.role}</th><td>{r.person}</td><td>{r.email && <a href={`mailto:${r.email}`}>{r.email}</a>}</td></tr>)}
            </tbody>
          </table>
        </Section>
      )}

      {children.length > 0 && (
        <Section title="Committees">
          <ul className="plain-list">{children.map(c => <li key={c.slug}><Link to={`/organizations/${c.slug}`}>{c.name}</Link> <span className="muted">· {c.meetingCadence}</span></li>)}</ul>
        </Section>
      )}

      {myPrograms.length > 0 && (
        <Section title="Events and projects">
          <ul className="plain-list">{myPrograms.map(p => <li key={p.slug}>{programHref(p) ? <Link to={programHref(p)}>{p.name}</Link> : p.name}</li>)}</ul>
        </Section>
      )}

      {up.length > 0 && (
        <Section title="Coming up"><ul className="event-list">{up.map(e => <EventRow key={e.slug} e={e} />)}</ul></Section>
      )}

      {recentPosts.length > 0 && (
        <Section title="Recent posts" action={o.slug === 'cnia' ? <Link to="/agendas">All agendas →</Link> : undefined}>
          <ul className="post-list">{recentPosts.map(p => <PostRow key={p.slug} p={p} />)}</ul>
        </Section>
      )}

    </article>
  )
}
