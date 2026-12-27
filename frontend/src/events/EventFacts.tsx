import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { SkyEvent } from '../api'
import { articleAbout } from '../encyclopedia/articles'
import { MESSENGERS, degrees, eventTitle, falseAlarm, position, utc } from '../format'
import { MessengerIcon } from '../sky/SkyMap'
import { Badges } from './Badges'

export interface Fact {
  label: string
  value: string
}

/** What is known about an event. Facts that were not reported are left out. */
export function factsOf(event: SkyEvent): Fact[] {
  const facts = [
    { label: 'Observed by', value: event.mission + (event.instrument ? ` (${event.instrument})` : '') },
    { label: 'Signal', value: MESSENGERS[event.messenger].label },
    { label: 'Triggered', value: utc(event.triggerTime) },
    {
      label: 'Position',
      value: event.ra !== null && event.dec !== null ? position(event.ra, event.dec) : 'Not reported',
    },
  ]
  if (event.errorRadius !== null) {
    const confidence = event.containment === null ? '' : ` (${Math.round(event.containment * 100)}% confidence)`
    facts.push({ label: 'Uncertainty', value: `${degrees(event.errorRadius)} radius${confidence}` })
  }
  if (event.classification) facts.push({ label: 'Likely source', value: event.classification })
  if (event.falseAlarmRate !== null) {
    facts.push({ label: 'Noise like this', value: falseAlarm(event.falseAlarmRate) })
  }
  return facts
}

interface Props {
  event: SkyEvent
  /** Extra content in front of a fact's label. */
  mark?: (label: string) => ReactNode
}

export function EventFacts({ event, mark }: Props) {
  const article = articleAbout(event)
  return (
    <>
      <h2>
        <MessengerIcon messenger={event.messenger} /> {eventTitle(event)}
      </h2>
      <Badges event={event} />
      <dl>
        {factsOf(event).map(({ label, value }) => (
          <div key={label}>
            <dt>
              {mark?.(label)}
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        <Link to={`/encyclopedia/${article.slug}`}>What is this? Read about {article.title.toLowerCase()}</Link>
      </p>
    </>
  )
}
