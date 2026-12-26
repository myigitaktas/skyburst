import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Badges } from '../events/Badges'
import { EventFacts } from '../events/EventFacts'
import { EventList } from '../events/EventList'
import { ALERT_TYPES } from '../format'
import { SkyMap } from '../sky/SkyMap'
import { mapProjection } from '../sky/projection'
import { EXAMPLE_NOW, exampleEvents, exampleWatch, merger, stages } from './examples'

export function GuidePage() {
  return (
    <div className="reading guide">
      <h2 className="page-title">What am I looking at?</h2>
      <p>
        Every now and then something in the universe flashes, collides or explodes. Observatories report it within
        seconds, and the <Link to="/">live sky</Link> shows these reports as they arrive. This page explains each part
        of it. All events on this page are invented examples.
      </p>
      <TheMap />
      <TheList />
      <HowAnEventDevelops />
      <TheDetails />
      <Watches />
    </div>
  )
}

/** Where on the sky each number of the explanation goes, and what it points at. */
const CALLOUTS: { at: [number, number]; title: string; text: ReactNode }[] = [
  {
    at: [318, 38],
    title: 'An event',
    text: 'The shape and the colour tell you what was detected: an orange circle for light of any kind, from radio waves to gamma rays, a green triangle for neutrinos and a blue diamond for gravitational waves.',
  },
  {
    at: [152, 46],
    title: 'The area where the source may be',
    text: 'Many instruments know only roughly where a signal came from. The marker is the best guess, and the real source is probably somewhere in the shaded area. A small area means a precise position.',
  },
  {
    at: [197, -49],
    title: 'A withdrawn event',
    text: 'Faded, with a dashed outline. The observatory looked again and took its report back.',
  },
  {
    at: [62, 18],
    title: 'A watch',
    text: 'The dotted circle is a part of the sky that you asked to be notified about.',
  },
  {
    at: [283, -2],
    title: 'The Milky Way',
    text: 'The wide band is the disk of our own galaxy, seen from the inside. Events far away from it often come from other galaxies.',
  },
  {
    at: [45, -6],
    title: 'The coordinates',
    text: 'The sky has a grid like the one on a globe. Declination is the latitude, from −90° to +90°. Right ascension is the longitude, counted in hours from 0 to 24, where one hour is 15°.',
  },
]

function TheMap() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  return (
    <section>
      <h3>The map</h3>
      <p>
        This is the whole sky at once, flattened like a map of the world. We see the sky from the inside, so east is on
        the left. The map does not depend on where you are, and half of it is always below your horizon.
      </p>
      <SkyMap events={exampleEvents} watches={[exampleWatch]} selectedId={selectedId} onSelect={setSelectedId}>
        {CALLOUTS.map(({ at, title }, index) => {
          const [x, y] = mapProjection(at) ?? [0, 0]
          return (
            <g key={title} className="callout" transform={`translate(${x},${y})`} aria-hidden="true">
              <circle r={12} />
              <text textAnchor="middle" dy="0.35em">
                {index + 1}
              </text>
            </g>
          )
        })}
      </SkyMap>
      <ol className="callouts">
        {CALLOUTS.map(({ title, text }) => (
          <li key={title}>
            <strong>{title}.</strong> {text}
          </li>
        ))}
      </ol>
    </section>
  )
}

function TheList() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [simulated] = exampleEvents
  return (
    <section>
      <h3>The list of events</h3>
      <p>
        The newest event is at the top. Each entry shows its name, how long ago it happened, who saw it and what was
        detected. “No position” means that the event is missing on the map. This is always so for gravitational waves,
        whose location has a complicated shape that Skyburst does not draw yet.
      </p>
      <div className="panel">
        <EventList events={exampleEvents} now={EXAMPLE_NOW} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      <p>Small labels mark events that need some care:</p>
      <dl className="explained">
        <Explained term={simulated && <Badges event={{ ...simulated, simulated: true }} />}>
          Invented by Skyburst to show how it works. It did not happen.
        </Explained>
        <Explained term={simulated && <Badges event={{ ...simulated, simulated: false, test: true }} />}>
          Sent by an observatory to check its own system. Hidden unless you select “Include test notices”.
        </Explained>
        <Explained term={simulated && <Badges event={{ ...simulated, simulated: false, status: 'RETRACTED' }} />}>
          Taken back by the observatory, for example because it was noise.
        </Explained>
      </dl>
    </section>
  )
}

function HowAnEventDevelops() {
  const [step, setStep] = useState(0)
  const stage = stages[step]
  if (!stage) return null
  return (
    <section>
      <h3>How an event develops</h3>
      <p>
        An event is not one message but a series of notices, each more precise than the last. Go through the notices of
        this gamma-ray burst and watch the map. The buttons show the time since the burst.
      </p>
      <div className="version-switch" role="group" aria-label="Time since the burst">
        {stages.map(({ after }, index) => (
          <button key={after} type="button" aria-pressed={index === step} onClick={() => setStep(index)}>
            {after}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <strong>{ALERT_TYPES[stage.alertType]}.</strong> {stage.explanation}
      </p>
      <SkyMap events={[stage.event]} watches={[]} selectedId={stage.event.id} onSelect={() => undefined} />
      <p>
        The details of an event list all its notices with a link to the original message. Besides “First notice” and
        “Update” you may find “Seen again”, when a known source was detected once more, and “Retraction”, when the
        report was withdrawn.
      </p>
    </section>
  )
}

function TheDetails() {
  return (
    <section>
      <h3>The details of an event</h3>
      <p>Select an event on the map or in the list to see what is known about it. Two examples:</p>
      {[stages[2]?.event, merger].map(
        (event) =>
          event && (
            <div key={event.id} className="panel">
              <EventFacts event={event} />
            </div>
          ),
      )}
      <dl className="explained">
        <Explained term="Name">
          Usually the kind of event and its date. GRB 260314A is the first gamma-ray burst of 14 March 2026. Until an
          event has a name, you see the number that the observatory gave it.
        </Explained>
        <Explained term="Observed by">
          The observatory and, in brackets, its instrument. H1 and L1 are the two LIGO detectors in Hanford and
          Livingston, V1 is Virgo in Italy and K1 is KAGRA in Japan.
        </Explained>
        <Explained term="Triggered">
          When the signal reached the detector. Astronomers all over the world use UTC, so no time zone is needed.
        </Explained>
        <Explained term="Position">
          Right ascension and declination, both in degrees. This is where to point a telescope.
        </Explained>
        <Explained term="Uncertainty">
          The size of the shaded area. “5.0° radius (90% confidence)” means that the source is inside this circle in 9 of
          10 cases. For comparison, the full Moon is half a degree wide.
        </Explained>
        <Explained term="Likely source">
          The most probable cause, if the observatory states one. For gravitational waves, BNS stands for two neutron
          stars, NSBH for a neutron star and a black hole, BBH for two black holes, and Terrestrial for noise on Earth.
          For gamma rays, GRB is a gamma-ray burst, SGR a flare of a magnetar, and TGF a flash from a thunderstorm on
          Earth.
        </Explained>
        <Explained term="Noise like this">
          How often chance alone produces a signal this strong. “One every 110 years” is convincing, “one every 20 days”
          is not.
        </Explained>
        <Explained term="Possibly related">
          Events that other observatories reported within 500 seconds and that may come from the same place. In 2017 such
          a match showed that colliding neutron stars cause gamma-ray bursts. Most matches are only coincidences.
        </Explained>
      </dl>
    </section>
  )
}

function Watches() {
  return (
    <section>
      <h3>Watches and notifications</h3>
      <p>
        A watch tells Skyburst what you are interested in: one kind of signal, one part of the sky, or both. For example,
        a watch with RA 85, Dec 5 and radius 15 covers most of the constellation Orion. When a matching notice arrives,
        it appears under “Notifications”. You need no account, because your watches belong to this browser.
      </p>
      <p>
        To find out what the events themselves are, continue with the <Link to="/encyclopedia">encyclopedia</Link>.
      </p>
    </section>
  )
}

function Explained({ term, children }: { term: ReactNode; children: ReactNode }) {
  return (
    <div>
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  )
}
