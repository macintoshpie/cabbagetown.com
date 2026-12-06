import { Link } from 'react-router-dom'
import { fmtDate, org, programHref, programs, upcoming } from '../content'
import './home.css'
import './home-blocks.css'
import './links.css'
import './sections.css'

export default function GetInvolved() {
  const general = org('cabbagetown-initiative')!.links.find(l => l.kind === 'donate')!
  const focc = org('focc')!.links.find(l => l.kind === 'join')
  const cnia = org('cnia')!.links.find(l => l.kind === 'join')
  const funds = programs.filter(p => p.status === 'active').map(p => ({ p, link: p.links.find(l => l.kind === 'donate') })).filter(x => x.link)
  const open = programs.map(p => ({ p, link: p.links.find(l => l.kind === 'volunteer'), next: upcoming({ program: p.slug })[0] })).filter(x => x.link)
  const calls = programs.flatMap(p => p.links.filter(l => l.kind === 'apply').map(link => ({ p, link })))
  return (
    <div className="hm hv6 pg-sec">
      <h1 className="sc-title">Get involved</h1>
      <div className="v6-stage">
        <section className="v6-b sc-brick sc-way sc-w7">
          <h2>Give</h2>
          <p className="sc-text">Every contribution helps keep Cabbagetown thriving.</p>
          <div className="v6-acts">
            <a className="v6-btn v6-ink" href={general.url} target="_blank" rel="noreferrer">Give once</a>
            {focc && <a className="v6-btn" href={focc.url} target="_blank" rel="noreferrer">{focc.label}</a>}
          </div>
          <div className="sc-last">
            <p className="sc-small">Or give to something specific:</p>
            <div className="sc-chips">
              {funds.map(({ p, link }) => <a key={p.slug} className="v6-btn" href={link!.url} target="_blank" rel="noreferrer">{p.name.replace(/^Cabbagetown |Joyce Brookshire Memorial | Chili Cook-off and Bluegrass Festival| Mural Project| at Cabbagetown Park/g, '')}</a>)}
            </div>
          </div>
        </section>

        <section className="v6-b sc-green sc-way sc-w5">
          <h2>Vote at CNIA meetings</h2>
          <p className="sc-text">All residents and businesses of Cabbagetown are considered members of CNIA, but a membership form shall be required and filed in advance of voting at any meeting.</p>
          {cnia && <div className="v6-acts"><a className="v6-btn" href={cnia.url} target="_blank" rel="noreferrer">Register to vote</a></div>}
        </section>

        <section className="v6-b sc-plain sc-way sc-w6">
          <h2>Volunteer</h2>
          {open.length > 0 && (
            <ul className="sc-rows">{open.map(({ p, link, next }) => (
              <li key={p.slug}>
                <div><b>{programHref(p) ? <Link className="sc-go" to={programHref(p)}>{p.name}</Link> : p.name}</b>{next && <span>{fmtDate(next.start, { month: 'long', day: 'numeric' })}</span>}</div>
                <a className="v6-btn" href={link!.url} target="_blank" rel="noreferrer">Sign up</a>
              </li>
            ))}</ul>
          )}
          <p className="sc-text sc-small">Or <a href="mailto:info@cabbagetown.com">email info@cabbagetown.com</a>. The Community Center also keeps a <Link to="/neighborhood/wishlist">wishlist of items</Link>.</p>
        </section>

        {calls.length > 0 && (
          <section className="v6-b sc-plain sc-way sc-w6">
            <h2>Perform or exhibit</h2>
            <ul className="sc-rows">{calls.map(({ p, link }) => (
              <li key={p.slug + link.url}>
                <div><b><Link className="sc-go" to={programHref(p)}>{p.name}</Link></b><span>{link.label}</span></div>
                <a className="v6-btn" href={link.url} target="_blank" rel="noreferrer">Apply</a>
              </li>
            ))}</ul>
          </section>
        )}
      </div>
    </div>
  )
}
