import { Link } from 'react-router-dom'
import { fmtDate, page, posts, program, programHref, programs } from '../content'
import './home.css'
import './neighborhood.css'

// Every standing page lives here, in three groups. The lists are by hand, in the order a neighbor would expect.
const PLACES = ['page:park', 'page:community-center', 'page:garden', 'page:krog', 'program:stacks-squares']
const KNOW = ['history', 'joyce-brookshire', 'historic-preservation', 'park-repairs', 'filming', 'transit']

const small = (img: string) => img.replace('1000w', '500w')

export default function Neighborhood() {
  const places = PLACES.map(id => {
    const [type, slug] = id.split(':')
    if (type === 'page') { const p = page(slug); return p && { to: `/neighborhood/${p.slug}`, title: p.title, summary: p.summary, hero: p.hero } }
    const p = program(slug); return p && { to: programHref(p), title: p.name, summary: p.summary, hero: p.hero }
  }).filter(Boolean) as { to: string; title: string; summary: string; hero: string }[]
  const building = programs.filter(p => p.kind === 'project' && p.status === 'active')
  const know = KNOW.map(page).filter(Boolean) as NonNullable<ReturnType<typeof page>>[]

  return (
    <div className="hm nb">
      <h1>The neighborhood</h1>

      <section className="hm-obj nb-places">
        <h2 className="hm-title">Places</h2>
        <ul className="nb-cards">
          {places.map(p => (
            <li key={p.to}>
              <Link to={p.to}>
                {p.hero && <img src={small(p.hero)} alt="" />}
                <div><h3>{p.title}</h3><p>{p.summary}</p></div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {building.length > 0 && (
        <section className="hm-obj nb-built">
          <h2 className="hm-title">In the works</h2>
          <ul className="nb-projects">
            {building.map(p => {
              const latest = posts.find(u => u.programs.includes(p.slug))
              const give = p.links.find(l => l.kind === 'donate' && /^https?:/.test(l.url))
              return (
                <li key={p.slug}>
                  {p.hero && <Link to={programHref(p)} tabIndex={-1} aria-hidden="true"><img src={small(p.hero)} alt="" /></Link>}
                  <div>
                    <h3><Link to={programHref(p)}>{p.name}</Link></h3>
                    <p>{p.summary}</p>
                    <div className="hm-now-acts">
                      <Link to={programHref(p)}>About the project</Link>
                      {latest && <Link to={`/posts/${latest.slug}`}>Latest update · {fmtDate(latest.date + 'T12:00:00', { month: 'short', day: 'numeric' })}</Link>}
                      {give && <a className="hm-give" href={give.url} target="_blank" rel="noreferrer">Donate</a>}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="hm-obj nb-know">
        <h2 className="hm-title">Good to know</h2>
        <p className="nb-note">History, rules and how to get things done.</p>
        <ul className="nb-list">
          {know.map(p => <li key={p.slug}><Link to={`/neighborhood/${p.slug}`}><b>{p.title}</b><span>{p.summary}</span></Link></li>)}
          <li><Link to="/newspaper"><b>Cabbagetown Neighbor</b><span>The monthly paper, every issue since 1993.</span></Link></li>
        </ul>
      </section>
    </div>
  )
}
