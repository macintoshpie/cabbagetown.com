import { Link, useParams } from 'react-router-dom'
import { page, postsFor, programHref, projectsAt, upcoming, venues } from '../content'
import NotFound from './NotFound'
import { Actions, Body, ComingUp, Top } from './ProgramPage'
import './detail.css'

export default function ContentPage({ slug: fixed }: { slug?: string }) {
  const params = useParams()
  const slug = fixed ?? params.slug!
  const p = page(slug)
  if (!p) return <NotFound />
  const v = venues.find(x => x.page === slug)
  const here = v ? upcoming().filter(e => e.place === v.slug).slice(0, 4) : []
  const projects = projectsAt(slug)
  const wishlist = slug === 'community-center' ? page('wishlist') : undefined
  const hasSide = here.length > 0 || projects.length > 0
  return (
    <div className="hm hv6 pg-detail" key={slug}>
      <Top tone="plain" title={p.title} summary={p.summary} hero={p.hero}>
        {v?.address && <div className="dt-facts"><p><span>{v.address}</span></p></div>}
        <Actions links={(p.links ?? []).slice(0, 3)}>
          {wishlist && <Link className="v6-out" to="/neighborhood/wishlist">{wishlist.title}</Link>}
        </Actions>
      </Top>

      <div className={`dt-cols${p.body ? '' : ' is-solo'}`}>
        {hasSide && (
          <aside className="dt-side">
            {here.length > 0 && <ComingUp title="Coming up here" events={here} place={false} />}
            {projects.map(pr => {
              const latest = postsFor({ program: pr.slug })[0]
              const give = pr.links.find(l => l.kind === 'donate')
              const active = pr.status === 'active'
              return (
                <section className="v6-b dt-proj" key={pr.slug}>
                  {active && <div className="v6-label">In progress</div>}
                  <h2>{active ? <Link className="dt-go" to={programHref(pr)}>{pr.name}</Link> : pr.name}</h2>
                  {pr.summary && <p>{pr.summary}</p>}
                  {active && latest && <p>Latest: <Link className="dt-in" to={`/posts/${latest.slug}`}>{latest.title}</Link></p>}
                  {active && give && <div className="v6-acts dt-acts"><a className="v6-btn v6-ink" href={give.url} target="_blank" rel="noreferrer">{give.label}</a></div>}
                </section>
              )
            })}
          </aside>
        )}
        {p.body && <Body html={p.body} hero={p.hero} />}
      </div>
    </div>
  )
}
