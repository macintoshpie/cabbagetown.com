import { PostRow } from '../components/bits'
import { groupByYear, news } from '../content'

export default function News() {
  return (
    <>
      <h1>News</h1>
      {groupByYear(news).map(([year, list]) => (
        <section className="section" key={year}>
          <h2>{year}</h2>
          <ul className="post-list">{list.map(p => <PostRow key={p.slug} p={p} />)}</ul>
        </section>
      ))}
    </>
  )
}
