import { useEffect, useState } from 'react'
import { CitedText } from '../citations/CitedText'
import { SkyChart, SkyMap } from '../sky/SkyMap'
import { viewAround } from '../sky/projection'
import type { FamousEvent } from './famousEvent'

/** Long enough to read a step. */
const SECONDS_PER_STEP = 9

interface Props {
  event: FamousEvent
  numbers: Map<string, number>
}

export function Replay({ event: { steps, closeUp }, numbers }: Props) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const last = steps.length - 1
  const running = playing && index < last

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setIndex(index + 1), SECONDS_PER_STEP * 1000)
    return () => clearTimeout(timer)
  }, [running, index])

  const step = steps[index]
  if (!step) return null

  function goTo(next: number) {
    setPlaying(false)
    setIndex(next)
  }

  function play() {
    if (index === last) setIndex(0)
    setPlaying(true)
  }

  const map = { events: step.events, watches: [], selectedId, onSelect: setSelectedId }
  return (
    <div className="replay">
      <div>
        <SkyMap {...map} />
        <h4>Closer view</h4>
        <div className="close-up">
          <SkyChart {...map} view={viewAround(closeUp.around, closeUp.width)} showNames />
        </div>
      </div>
      <div>
        <div className="replay-controls">
          <button type="button" className="play" onClick={running ? () => setPlaying(false) : play}>
            {running ? 'Pause' : 'Play'}
          </button>
          <button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>
            Back
          </button>
          <button type="button" disabled={index === last} onClick={() => goTo(index + 1)}>
            Next
          </button>
        </div>
        <ol className="steps">
          {steps.map(({ when, title }, position) => (
            <li key={title}>
              <button
                type="button"
                aria-current={position === index ? 'step' : undefined}
                onClick={() => goTo(position)}
              >
                <span className="when">{when}</span>
                {title}
              </button>
            </li>
          ))}
        </ol>
        <div aria-live="polite">
          <CitedText paragraphs={[step.text]} numbers={numbers} />
        </div>
        {step.events.every((event) => event.ra === null) && (
          <p className="muted">Nothing is on the map, because no position is known yet.</p>
        )}
      </div>
    </div>
  )
}
