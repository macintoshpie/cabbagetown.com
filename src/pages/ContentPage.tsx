import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EventRow, LinkButtons, Prose, Section } from '../components/bits'
import { page, postsFor, programHref, projectsAt, upcoming, venues } from '../content'
import NotFound from './NotFound'

export default function ContentPage({ slug: fixed }: { slug?: string }) {
  const params = useParams()
  const slug = fixed ?? params.slug!
  const p = page(slug)
  const [open, setOpen] = useState(false)
  if (!p) return <NotFound />
  const v = venues.find(x => x.page === slug)
  const here = v ? upcoming().filter(e => e.place === v.slug).slice(0, 4) : []
  const long = p.body.length > 6000
  const projects = projectsAt(slug)
  return (
    <article key={slug}>
      <h1>{p.title}</h1>
      {p.summary && <p className="lede">{p.summary}</p>}
      {v?.address && <p className="muted">{v.address}</p>}
      <LinkButtons links={(p.links ?? []).slice(0, 3)} />
      {slug === 'community-center' && page('wishlist') && <p><Link to="/neighborhood/wishlist">{page('wishlist')!.title} →</Link> <span className="muted small">{page('wishlist')!.summary}</span></p>}
      {projects.map(pr => {
        const latest = postsFor({ program: pr.slug })[0]
        const give = pr.links.find(l => l.kind === 'donate')
        return pr.status === 'active' ? (
          <div className="status-box project" key={pr.slug}>
            <span className="status active">In progress</span>
            <strong>{pr.name}</strong>
            <span>{pr.summary}</span>
            {latest && <span>Latest: <Link to={`/posts/${latest.slug}`}>{latest.title}</Link></span>}
            <span><Link to={programHref(pr)}>More about this project →</Link></span>
            {give && <a className="btn btn-small btn-outline" href={give.url} target="_blank" rel="noreferrer">{give.label}</a>}
          </div>
        ) : <p key={pr.slug}><strong>{pr.name}.</strong> {pr.summary}</p>
      })}
      {here.length > 0 && <Section title="Coming up here"><ul className="event-list">{here.map(e => <EventRow key={e.slug} e={e} />)}</ul></Section>}
      <div className={long && !open ? 'clamp' : ''}><Prose html={p.body} className="legacy" /></div>
      {long && !open && <button className="btn btn-outline" onClick={() => setOpen(true)}>Keep reading</button>}
    </article>
  )
}
