import { Link } from 'react-router-dom'
import { Post, groupByYear, news, organizations, postDate, programs } from '../content'
import './home.css'
import './home-blocks.css'
import './links.css'
import './sections.css'

/** What a post is about, in the short name people say: "amphitheatre", "playscapes", or the group's initials. */
export const about = (p: Post) => {
  const pr = programs.find(x => x.slug === p.programs[0])
  return pr ? pr.slug.replace(/-/g, ' ') : organizations.find(o => o.slug === p.organization)?.shortName ?? ''
}

/** The home page's News list: a small "date · subject" line, the title, and the mark at the row's right edge. */
export function PostList({ list, wide, year, subject = true }: { list: Post[]; wide?: boolean; year?: boolean; subject?: boolean }) {
  return (
    <ul className={`sc-list ${wide ? 'is-wide' : ''}`}>
      {list.map(p => (
        <li key={p.slug}>
          <Link to={`/posts/${p.slug}`}>
            <small>
              <span>{postDate(p, year ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' })}</span>
              {subject && about(p) && <span>{about(p)}</span>}
              {p.attachments.length > 0 && <span>{p.attachments.length === 1 ? 'PDF' : `${p.attachments.length} files`}</span>}
            </small>
            <b>{p.title}</b>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function News() {
  return (
    <div className="hm hv6 pg-sec">
      <h1 className="sc-title">News</h1>
      {groupByYear(news).map(([year, list]) => (
        <section className="v6-b sc-plain sc-listblock" key={year}>
          <div className="v6-head"><h2>{year}</h2></div>
          <PostList list={list} wide />
        </section>
      ))}
    </div>
  )
}
