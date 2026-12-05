import { Post, fmtMonth, groupByYear, now, postsFor } from '../content'
import { PostList } from './News'
import './home.css'
import './home-blocks.css'
import './links.css'
import './sections.css'

/** Issues whose real front page is in public/covers. Every other issue gets the drawn one. */
const COVERS = new Set(['cabbagetown-neighbor-2006-12', 'cabbagetown-neighbor-2026-12'])
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pdf = (p: Post) => p.attachments[0]?.url

// The paper: the latest issue as the object it is, then every year as a row of twelve months. An empty place is a month with no issue.
function Newspaper({ title, items }: { title: string; items: Post[] }) {
  const latest = items[0]
  return (
    <div className="hm hv6 pg-sec">
      <h1 className="sc-title">{title}</h1>
      <section className="v6-b sc-yellow sc-paper">
        {latest && (
          <div className="sc-latest">
            <a className="sc-latest-cover" href={pdf(latest)} target="_blank" rel="noreferrer" aria-label={`Read ${latest.title}`}>
              {COVERS.has(latest.slug) && <img src={`covers/${latest.slug}.jpg`} alt="" />}
            </a>
            <div>
              <div className="v6-paper-title">{fmtMonth(latest.date)}</div>
              <div className="v6-paper-sub">{latest.date.slice(0, 7) === now().toISOString().slice(0, 7) ? 'This month' : 'Latest issue'}</div>
              <div className="v6-acts"><a className="v6-btn v6-ink" href={pdf(latest)} target="_blank" rel="noreferrer">Read it</a></div>
            </div>
          </div>
        )}
        {groupByYear(items).map(([year, list]) => (
          <div className="sc-year" key={year}>
            <h2>{year}</h2>
            <ol className="sc-months">
              {MONTHS.map((m, k) => {
                const p = list.find(x => Number(x.date.slice(5, 7)) === k + 1)
                return (
                  <li key={m}>
                    {p && (
                      <a className={`sc-issue ${COVERS.has(p.slug) ? 'has-cover' : ''}`} href={pdf(p)} target="_blank" rel="noreferrer" aria-label={fmtMonth(p.date)}>
                        <b>{m}</b>
                        {COVERS.has(p.slug) ? <img src={`covers/${p.slug}.jpg`} alt="" /> : <i />}
                      </a>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </section>
    </div>
  )
}

export default function Archive({ kind, title }: { kind: string; title: string; intro: string }) {
  const items = postsFor({ kind })
  if (kind === 'issue') return <Newspaper title={title} items={items} />
  return (
    <div className="hm hv6 pg-sec">
      <h1 className="sc-title">{title}</h1>
      {groupByYear(items).map(([year, list]) => (
        <section className="v6-b sc-plain sc-listblock" key={year}>
          <div className="v6-head"><h2>{year}</h2></div>
          <PostList list={list} wide subject={false} />
        </section>
      ))}
    </div>
  )
}
