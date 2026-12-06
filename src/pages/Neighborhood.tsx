import { Link } from 'react-router-dom'
import { page, program, programHref, programs } from '../content'
import './home.css'
import './home-blocks.css'
import './links.css'
import './neighborhood.css'

// Every standing page lives here, in three groups. The lists are by hand, in the order a neighbor would expect.
const PLACES = ['page:park', 'page:community-center', 'page:garden', 'page:krog', 'program:stacks-squares']
const KNOW = ['history', 'joyce-brookshire', 'historic-preservation', 'park-repairs', 'filming', 'transit']

export default function Neighborhood() {
  const places = PLACES.map(id => {
    const [type, slug] = id.split(':')
    if (type === 'page') { const p = page(slug); return p && { to: `/neighborhood/${p.slug}`, title: p.title, summary: p.summary, hero: p.hero } }
    const p = program(slug); return p && { to: programHref(p), title: p.name, summary: p.summary, hero: p.hero }
  }).filter(Boolean) as { to: string; title: string; summary: string; hero: string }[]
  const building = programs.filter(p => p.kind === 'project' && p.status === 'active')
  const know = [
    ...(KNOW.map(page).filter(Boolean) as NonNullable<ReturnType<typeof page>>[]).map(p => ({ to: `/neighborhood/${p.slug}`, title: p.title, summary: p.summary })),
    { to: '/newspaper', title: 'Cabbagetown Neighbor', summary: 'The neighborhood’s monthly newspaper is now available for digital download.' },
  ]

  return (
    <div className="hm hv6 pg-nb">
      <h1 className="sr-only">The neighborhood</h1>

      {/* Places: the photo is half the block, as on the home page; the whole block opens the page. */}
      <section>
        <h2 className="nb-h">Places</h2>
        <ul className="v6-stage nb-places">
          {places.map(p => (
            <li key={p.to} className="v6-b nb-place">
              <div className="nb-pic">{p.hero && <img src={p.hero} alt="" />}</div>
              <div className="nb-words">
                <h3><Link className="nb-go" to={p.to}>{p.title}</Link></h3>
                {p.summary && <p>{p.summary}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {building.length > 0 && (
        <section>
          <h2 className="nb-h">In the works</h2>
          <div className="v6-stage">
            {building.map(p => {
              return (
                <article key={p.slug} className={`v6-b v6-proj ${building.length % 2 ? 'is-odd' : ''}`}>
                  <Link className="v6-proj-pic" to={programHref(p)} tabIndex={-1} aria-hidden>{p.hero && <img src={p.hero} alt="" />}</Link>
                  <div className="v6-proj-words">
                    <h3><Link to={programHref(p)}>{p.name}</Link></h3>
                    {p.summary && <p>{p.summary}</p>}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className="nb-h">Good to know</h2>
        <div className="v6-b nb-know">
          <ul className="nb-list">
            {know.map(k => <li key={k.to}><Link to={k.to}><b>{k.title}</b>{k.summary && <span>{k.summary}</span>}</Link></li>)}
          </ul>
        </div>
      </section>
    </div>
  )
}
