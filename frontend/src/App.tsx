import { NavLink, Outlet, Route, Routes } from 'react-router'
import { DEMO } from './demo/mode'
import { NoticePage } from './demo/NoticePage'
import { ArticlePage } from './encyclopedia/ArticlePage'
import { EncyclopediaPage } from './encyclopedia/EncyclopediaPage'
import { FamousEventPage } from './famous/FamousEventPage'
import { FamousEventsPage } from './famous/FamousEventsPage'
import { GuidePage } from './guide/GuidePage'
import { LivePage } from './live/LivePage'
import { NewsPage } from './news/NewsPage'
import { StarPage } from './stars/StarPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<LivePage />} />
        <Route path="guide" element={<GuidePage />} />
        <Route path="famous-events" element={<FamousEventsPage />} />
        <Route path="famous-events/:slug" element={<FamousEventPage />} />
        <Route path="discoveries" element={<NewsPage />} />
        <Route path="star-simulator" element={<StarPage />} />
        <Route path="encyclopedia" element={<EncyclopediaPage />} />
        <Route path="encyclopedia/:slug" element={<ArticlePage />} />
        {DEMO && <Route path="notices/:eventId/:revisionId" element={<NoticePage />} />}
        <Route path="*" element={<p>This page does not exist.</p>} />
      </Route>
    </Routes>
  )
}

function Layout() {
  return (
    <>
      <header>
        <h1>Skyburst</h1>
        <p>Brief cosmic events, as they are reported</p>
        <nav>
          <NavLink to="/" end>
            {DEMO ? 'Sky map' : 'Live sky'}
          </NavLink>
          <NavLink to="/guide">What am I looking at?</NavLink>
          <NavLink to="/famous-events">Famous events</NavLink>
          <NavLink to="/discoveries">Recent discoveries</NavLink>
          <NavLink to="/star-simulator">Star simulator</NavLink>
          <NavLink to="/encyclopedia">Encyclopedia</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        Data from the{' '}
        <a href="https://gcn.nasa.gov" target="_blank" rel="noreferrer">
          General Coordinates Network
        </a>
        . Skyburst is an independent project and is not affiliated with NASA.
      </footer>
    </>
  )
}
