import { Link, useParams } from 'react-router'
import { CitedText } from '../citations/CitedText'
import { SourceList } from '../citations/SourceList'
import { numberSources } from '../citations/citations'
import { articles } from '../encyclopedia/articles'
import { Replay } from './Replay'
import { famousEvents } from './events'
import type { FamousEvent } from './famousEvent'

export function FamousEventPage() {
  const { slug } = useParams()
  const event = famousEvents.find((candidate) => candidate.slug === slug)
  return event ? (
    <FamousEventView key={event.slug} event={event} />
  ) : (
    <p>
      There is no such event. <Link to="/famous-events">Back to the famous events</Link>
    </p>
  )
}

function FamousEventView({ event }: { event: FamousEvent }) {
  const numbers = numberSources([...event.steps.map((step) => step.text), event.meaning])
  const article = articles.find((candidate) => candidate.slug === event.article)
  return (
    <article className="reading famous">
      <Link to="/famous-events">Famous events</Link>
      <h2 className="page-title">{event.title}</h2>
      <p className="teaser">
        {event.date}. {event.teaser}
      </p>
      <p className="real">This really happened. The times and positions come from the sources below.</p>
      <Replay event={event} numbers={numbers} />
      <h3>Why it matters</h3>
      <CitedText paragraphs={[event.meaning]} numbers={numbers} />
      {article && (
        <p>
          <Link to={`/encyclopedia/${article.slug}`}>Read more about {article.title.toLowerCase()}</Link>
        </p>
      )}
      <SourceList sources={event.sources} numbers={numbers} accessed="27 December 2026" />
    </article>
  )
}
