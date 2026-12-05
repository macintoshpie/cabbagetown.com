import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Layout from './components/Layout'
import Home from './pages/Home'
import WhatsOn from './pages/WhatsOn'
import EventPage from './pages/EventPage'
import ProgramPage from './pages/ProgramPage'
import OrganizationPage from './pages/OrganizationPage'
import Meetings from './pages/Meetings'
import Archive from './pages/Archive'
import PostPage from './pages/PostPage'
import News from './pages/News'
import Neighborhood from './pages/Neighborhood'
import ContentPage from './pages/ContentPage'
import GetInvolved from './pages/GetInvolved'
import NotFound from './pages/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<WhatsOn />} />
          <Route path="/whats-on" element={<Navigate to="/events" replace />} />
          <Route path="/events/:slug" element={<EventPage />} />
          <Route path="/projects" element={<Navigate to="/neighborhood/park" replace />} />
          <Route path="/programs" element={<Navigate to="/events" replace />} />
          <Route path="/programs/:slug" element={<ProgramPage />} />
          <Route path="/organizations" element={<Navigate to="/meetings" replace />} />
          <Route path="/organizations/:slug" element={<OrganizationPage />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/agendas" element={<Archive kind="agenda" title="CNIA meeting agendas" intro="Agendas and presenter notes for the monthly CNIA meeting, newest first." />} />
          <Route path="/newspaper" element={<Archive kind="issue" title="Cabbagetown Neighbor" intro="The neighborhood's monthly newspaper. Every issue since 1993 as a PDF." />} />
          <Route path="/posts/:slug" element={<PostPage />} />
          <Route path="/news" element={<News />} />
          <Route path="/neighborhood" element={<Neighborhood />} />
          <Route path="/neighborhood/:slug" element={<ContentPage />} />
          <Route path="/about" element={<ContentPage slug="about" />} />
          <Route path="/get-involved" element={<GetInvolved />} />
          {['/give', '/join', '/volunteer'].map(p => <Route key={p} path={p} element={<Navigate to="/get-involved" replace />} />)}
          <Route path="/:slug" element={<ProgramPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}
