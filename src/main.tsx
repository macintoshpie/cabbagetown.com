import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './styles.css'
import './theme.css'

// experiment: ?l=1, ?l=2 or ?l=3 before the # tries a way of marking links (pages/links-*.css)
const l = new URLSearchParams(window.location.search).get('l')
if (l) document.documentElement.dataset.links = l

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
)
