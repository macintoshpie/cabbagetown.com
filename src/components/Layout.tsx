import { NavLink, Link, Outlet } from 'react-router-dom'
import { organizations, page } from '../content'
import Tuner from './Tuner'

const LOGO = 'https://images.squarespace-cdn.com/content/v1/5c6b689e8d9740541892fff5/1550543095994-61VJMQWVJUTRWTSGIZ5L/cabbagetown-header-logo.png?format=750w'
const NAV = [
  { to: '/events', label: 'Events' },
  { to: '/neighborhood', label: 'Neighborhood' },
  { to: '/meetings', label: 'Meetings' },
]

/** The design pickers are a working tool: add ?tune to the address to show them, ?notune to hide. */
function showTuner() {
  try {
    const q = window.location.search
    if (q.includes('notune')) localStorage.removeItem('ct-tuner')
    else if (q.includes('tune')) localStorage.setItem('ct-tuner', '1')
    return localStorage.getItem('ct-tuner') === '1'
  } catch { return false }
}

export default function Layout() {
  const links = page('site')?.links ?? []
  const newsletter = links.find(l => l.kind === 'newsletter')
  const shared = organizations.filter(o => !o.parent && o.slug !== 'npu-n' && o.kind !== 'partner')
  return (
    <div className="site">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo"><img src={LOGO} alt="Cabbagetown" /></Link>
          <nav className="nav" aria-label="Primary">
            {NAV.map(n => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          </nav>
          <Link className="btn btn-solid cta" to="/get-involved">Get involved</Link>
        </div>
      </header>
      <main className="main"><Outlet /></main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-who">
            <strong>Cabbagetown, Atlanta</strong>
            <p>
              This site is shared by {shared.map((o, i) => (
                <span key={o.slug}>{i > 0 && (i === shared.length - 1 ? ' and ' : ', ')}<Link to={`/organizations/${o.slug}`}>{o.name}</Link></span>
              ))}. <Link to="/meetings">Who does what</Link>
            </p>
          </div>
          <div className="footer-do">
            {newsletter && (
              <div className="footer-signup"><span>Get the paper and meeting reminders by email.</span><a href={newsletter.url} target="_blank" rel="noreferrer">Sign up</a></div>
            )}
            <ul className="footer-links">
              {links.filter(l => l.kind !== 'newsletter').map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></li>)}
              <li><Link to="/newspaper">Newspaper</Link></li>
            </ul>
          </div>
        </div>
      </footer>
      {showTuner() && <Tuner />}
    </div>
  )
}
