import { useLayoutEffect, useRef } from 'react'
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import { home, organizations, page } from '../content'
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

/** The menu. One chip marks the current section and slides to the next one when you change page. */
function Nav() {
  const ref = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    const nav = ref.current
    if (!nav) return
    const place = () => {
      const a = nav.querySelector<HTMLElement>('a.active')
      nav.dataset.on = a ? '1' : '0'
      if (!a) return
      nav.style.setProperty('--chip-x', `${a.offsetLeft}px`)
      nav.style.setProperty('--chip-y', `${a.offsetTop}px`)
      nav.style.setProperty('--chip-w', `${a.offsetWidth}px`)
      nav.style.setProperty('--chip-h', `${a.offsetHeight}px`)
    }
    place()
    // No slide on first paint or when the layout itself changes: only when the section does.
    const id = requestAnimationFrame(() => { nav.dataset.ready = '1' })
    const settle = () => { delete nav.dataset.ready; place(); requestAnimationFrame(() => { nav.dataset.ready = '1' }) }
    window.addEventListener('resize', settle)
    document.fonts?.ready.then(settle)
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', settle) }
  }, [pathname])
  return (
    <nav className="nav" aria-label="Primary" ref={ref}>
      {NAV.map(n => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
    </nav>
  )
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
          <Nav />
          <Link className="btn btn-solid cta" to="/get-involved">Get involved</Link>
        </div>
      </header>
      <main className="main"><Outlet /></main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-who">
            <strong>Cabbagetown, Atlanta</strong>
            {home.intro && <p>{home.intro}</p>}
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
            <ul className="footer-links footer-nav">
              {NAV.map(n => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
              <li><Link to="/get-involved">Get involved</Link></li>
            </ul>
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
