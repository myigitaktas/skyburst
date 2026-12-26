import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { SkyEvent } from '../api'
import { articleAbout } from '../encyclopedia/articles'
import { MESSENGERS, degrees, eventTitle, falseAlarm, position, utc } from '../format'
import { MessengerIcon } from '../sky/SkyMap'
import { Badges } from './Badges'

export function EventFacts({ event }: { event: SkyEvent }) {
  const article = articleAbout(event)
  return (
    <>
      <h2>
        <MessengerIcon messenger={event.messenger} /> {eventTitle(event)}
      </h2>
      <Badges event={event} />
      <dl>
        <Fact label="Observed by">
          {event.mission}
          {event.instrument && ` (${event.instrument})`}
        </Fact>
        <Fact label="Signal">{MESSENGERS[event.messenger].label}</Fact>
        <Fact label="Triggered">{utc(event.triggerTime)}</Fact>
        <Fact label="Position">
          {event.ra !== null && event.dec !== null ? position(event.ra, event.dec) : 'Not reported'}
        </Fact>
        {event.errorRadius !== null && (
          <Fact label="Uncertainty">
            {degrees(event.errorRadius)} radius
            {event.containment !== null && ` (${Math.round(event.containment * 100)}% confidence)`}
          </Fact>
        )}
        {event.classification && <Fact label="Likely source">{event.classification}</Fact>}
        {event.falseAlarmRate !== null && (
          <Fact label="Noise like this">{falseAlarm(event.falseAlarmRate)}</Fact>
        )}
      </dl>
      <p>
        <Link to={`/encyclopedia/${article.slug}`}>What is this? Read about {article.title.toLowerCase()}</Link>
      </p>
    </>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
