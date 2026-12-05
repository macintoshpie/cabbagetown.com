import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div>
      <h1>Not found</h1>
      <p>That page isn't in the prototype. <Link to="/">Back home</Link>.</p>
    </div>
  )
}
