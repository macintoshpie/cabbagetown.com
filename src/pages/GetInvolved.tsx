import { Link } from 'react-router-dom'
import { fmtDate, org, programHref, programs, upcoming } from '../content'

export default function GetInvolved() {
  const general = org('cabbagetown-initiative')!.links.find(l => l.kind === 'donate')!
  const focc = org('focc')!.links.find(l => l.kind === 'join')
  const cnia = org('cnia')!.links.find(l => l.kind === 'join')
  const funds = programs.filter(p => p.status === 'active').map(p => ({ p, link: p.links.find(l => l.kind === 'donate') })).filter(x => x.link)
  const open = programs.map(p => ({ p, link: p.links.find(l => l.kind === 'volunteer'), next: upcoming({ program: p.slug })[0] })).filter(x => x.link)
  const calls = programs.flatMap(p => p.links.filter(l => l.kind === 'apply').map(link => ({ p, link })))
  return (
    <>
      <h1>Get involved</h1>
      <section className="gi">
        <h2>Give</h2>
        <p>One fund covers the park, the Community Center, the festivals, and the murals. Tax-deductible.</p>
        <div className="link-buttons">
          <a className="btn btn-solid" href={general.url} target="_blank" rel="noreferrer">Give once</a>
          {focc && <a className="btn btn-outline" href={focc.url} target="_blank" rel="noreferrer">Become a Friend of Cabbagetown (monthly, from $10)</a>}
        </div>
        <p className="small">Or give to something specific: {funds.map(({ p, link }, i) => <span key={p.slug}>{i > 0 && ' · '}<a href={link!.url} target="_blank" rel="noreferrer">{p.name.replace(/^Cabbagetown |Joyce Brookshire Memorial | Chili Cook-off and Bluegrass Festival| Mural Project| at Cabbagetown Park/g, '')}</a></span>)}</p>
      </section>
      <section className="gi">
        <h2>Volunteer</h2>
        {open.length > 0 ? (
          <ul className="action-list">{open.map(({ p, link, next }) => (
            <li key={p.slug} className="action-row"><div><strong>{programHref(p) ? <Link to={programHref(p)}>{p.name}</Link> : p.name}</strong>{next && <div className="muted small">{fmtDate(next.start, { month: 'long', day: 'numeric' })}</div>}</div><a className="btn btn-small btn-outline" href={link!.url} target="_blank" rel="noreferrer">Sign up</a></li>
          ))}</ul>
        ) : null}
        <p>Or <a href="mailto:info@cabbagetown.com">email info@cabbagetown.com</a>. The Community Center also keeps a <Link to="/neighborhood/wishlist">wishlist of items</Link>.</p>
      </section>
      {calls.length > 0 && (
        <section className="gi">
          <h2>Perform or exhibit</h2>
          <ul className="action-list">{calls.map(({ p, link }) => (
            <li key={p.slug + link.url} className="action-row"><div><strong><Link to={programHref(p)}>{p.name}</Link></strong><div className="muted small">{link.label}</div></div><a className="btn btn-small btn-outline" href={link.url} target="_blank" rel="noreferrer">Apply</a></li>
          ))}</ul>
        </section>
      )}
      <section className="gi">
        <h2>Vote at CNIA meetings</h2>
        <p>Live or run a business here? You're already a CNIA member. To vote on zoning, licenses, and officers, file a one-page form a day before the <Link to="/meetings">meeting</Link>. Free, renews each March.</p>
        {cnia && <a className="btn btn-outline" href={cnia.url} target="_blank" rel="noreferrer">Register to vote</a>}
      </section>
    </>
  )
}
