import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fmtMonth, groupByYear, postsFor } from '../content'

export default function Archive({ kind, title, intro }: { kind: string; title: string; intro: string }) {
  const items = postsFor({ kind })
  const years = groupByYear(items)
  const [open, setOpen] = useState<string | null>(years[0]?.[0] ?? null)
  const decades = kind === 'issue'
  return (
    <>
      <h1>{title}</h1>
      <p className="lede">{intro} <span className="muted">{items.length} items.</span></p>
      {decades && (
        <div className="year-jump">
          {years.map(([y]) => <button key={y} className={y === open ? 'active' : ''} onClick={() => setOpen(y)}>{y}</button>)}
        </div>
      )}
      {years.filter(([y]) => !decades || y === open).map(([year, list]) => (
        <section className="section" key={year}>
          <h2>{year}</h2>
          <ul className={kind === 'issue' ? 'issue-grid' : 'post-list'}>
            {list.map(p => (
              <li key={p.slug}>
                {kind === 'issue' ? (
                  <a href={p.attachments[0]?.url} target="_blank" rel="noreferrer" className="issue">{fmtMonth(p.date).replace(` ${year}`, '')}</a>
                ) : (
                  <><span className="post-date">{p.date}</span> <Link to={`/posts/${p.slug}`}>{p.title}</Link>{p.attachments.length > 0 && <span className="muted small"> · {p.attachments.length} file{p.attachments.length > 1 ? 's' : ''}</span>}</>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
