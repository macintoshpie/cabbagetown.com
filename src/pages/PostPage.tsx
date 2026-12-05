import { Link, useParams } from 'react-router-dom'
import { Attribution, Prose } from '../components/bits'
import { events, fmtDate, posts } from '../content'
import NotFound from './NotFound'

export default function PostPage() {
  const { slug } = useParams()
  const p = posts.find(x => x.slug === slug)
  if (!p) return <NotFound />
  const e = p.event ? events.find(x => x.slug === p.event) : undefined
  const back = p.kind === 'agenda' ? '/agendas' : p.kind === 'issue' ? '/newspaper' : undefined
  return (
    <article>
      <div className="kicker">{p.kind} · <Attribution organization={p.organization} programs={p.programs} /></div>
      <h1>{p.title}</h1>
      <div className="meta">{fmtDate(p.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}{e && <> · <Link to={`/events/${e.slug}`}>meeting details</Link></>}</div>
      {p.attachments.length > 0 && (
        <ul className="attachments">{p.attachments.map(a => <li key={a.url}><a href={a.url} target="_blank" rel="noreferrer">{a.label}</a></li>)}</ul>
      )}
      {p.body && <Prose html={p.body} className="legacy" />}
      {back && <p><Link to={back}>← All {p.kind === 'agenda' ? 'agendas' : 'issues'}</Link></p>}
    </article>
  )
}
