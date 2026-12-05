import { Link, useParams } from 'react-router-dom'
import { events, news, org, postDate, posts, program, programHref } from '../content'
import NotFound from './NotFound'
import './home.css'
import './home-blocks.css'
import './links.css'
import './sections.css'

export default function PostPage() {
  const { slug } = useParams()
  const p = posts.find(x => x.slug === slug)
  if (!p) return <NotFound />
  const e = p.event ? events.find(x => x.slug === p.event) : undefined
  const back = p.kind === 'agenda' ? '/agendas' : p.kind === 'issue' ? '/newspaper' : undefined
  const pr = program(p.programs[0]), o = org(p.organization)
  // what it's about: the project if it has a page (in the short name people say), else the group
  const subject = pr && programHref(pr) ? <Link to={programHref(pr)}>{pr.slug.replace(/-/g, ' ')}</Link> : o ? <Link to={`/organizations/${o.slug}`}>{o.shortName}</Link> : null
  return (
    <div className="hm hv6 pg-sec">
      <article className="v6-b sc-article">
        <div className="sc-col">
          <div className="sc-kicker">{postDate(p)}{subject && <> · {subject}</>}</div>
          <h1 className="sc-title">{p.title}</h1>
          {e && <div className="sc-meta"><Link className="v6-out" to={`/events/${e.slug}`}>meeting details</Link></div>}
          {p.attachments.length > 0 && (
            <div className="v6-acts">{p.attachments.map(a => <a key={a.url} className="v6-btn" href={a.url} target="_blank" rel="noreferrer">{a.label}</a>)}</div>
          )}
          {p.image && <img className="sc-pic" src={p.image} alt="" />}
          {p.body && <div className="sc-prose" dangerouslySetInnerHTML={{ __html: p.body }} />}
          {p.link && <div className="v6-acts"><a className="v6-btn v6-ink" href={p.link.url} target="_blank" rel="noreferrer">{p.link.label}</a></div>}
          {(news.includes(p) || back) && (
            <div className="sc-back">
              {news.includes(p) && <Link className="v6-out" to="/news">All news</Link>}
              {back && <Link className="v6-out" to={back}>All {p.kind === 'agenda' ? 'agendas' : 'issues'}</Link>}
            </div>
          )}
        </div>
      </article>
    </div>
  )
}
