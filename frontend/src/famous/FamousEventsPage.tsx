import { Link } from 'react-router'
import { famousEvents } from './events'

export function FamousEventsPage() {
  return (
    <div className="reading overview">
      <h2 className="page-title">Famous events</h2>
      <p>
        Discoveries that changed astronomy, replayed step by step as the news came in. Unlike the simulated events on
        the live sky, these really happened. Times and positions come from the published reports.
      </p>
      <ul className="article-cards">
        {famousEvents.map(({ slug, title, date, teaser }) => (
          <li key={slug}>
            <Link to={slug}>
              <span>{date}</span>
              <strong>{title}</strong>
              <span>{teaser}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
