import { fetchNews, fetchSource } from '../api'
import { DEMO } from '../demo/mode'
import { day } from '../format'
import { useResource } from '../useResource'

export function NewsPage() {
  const { data, error } = useResource(fetchNews, 0)
  return (
    <div className="reading overview">
      <h2 className="page-title">Recent discoveries</h2>
      <p>
        What is new in astrophysics. The headlines are collected automatically from NASA and from ESO, the European
        Southern Observatory.
        {DEMO && <SavedOn />}
      </p>
      {error && <p className="error">{error}</p>}
      {data?.length === 0 && <p className="muted">No news yet. The first headlines arrive shortly after the start.</p>}
      <ul className="news">
        {data?.map(({ link, title, summary, source, publishedAt }) => (
          <li key={link}>
            <a href={link} target="_blank" rel="noreferrer">
              {title}
            </a>
            <span className="muted">
              {source}, {day(publishedAt)}
            </span>
            <p>{summary}</p>
          </li>
        ))}
      </ul>
      <p className="muted">
        Headlines and summaries are the work of NASA and ESO, shortened where they are long. The texts of ESO are used
        under the{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          Creative Commons Attribution 4.0
        </a>{' '}
        licence. Neither organisation endorses this website.
      </p>
    </div>
  )
}

function SavedOn() {
  const { data } = useResource(fetchSource, 0)
  return data?.lastContact ? <> This demo shows those of {day(data.lastContact)}.</> : null
}
