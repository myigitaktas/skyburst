import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { DEMO } from '../demo/mode'
import { EventFacts, factsOf } from '../events/EventFacts'
import { EventList } from '../events/EventList'
import { NoticeHistory } from '../events/NoticeHistory'
import { RelatedEvents } from '../events/RelatedEvents'
import { ALERT_TYPES } from '../format'
import { WatchPanel } from '../watches/WatchPanel'
import { Arrow, Label, MapPicture, SkyLine } from './MapPicture'
import {
  EXAMPLE_NOW,
  burst,
  exampleNotification,
  exampleRelated,
  exampleRevisions,
  exampleWatch,
  merger,
  nearbyNeutrino,
  neutrino,
  stages,
  testNotice,
  withdrawn,
} from './examples'

export function GuidePage() {
  return (
    <div className="reading overview guide">
      <h2 className="page-title">What am I looking at?</h2>
      <p>
        Every now and then something in the universe flashes, collides or explodes. Observatories report it within
        seconds, and the <Link to="/">sky map</Link> shows these reports. This page explains each part of it. All events
        on this page are invented examples.
      </p>
      <p>
        <span className="pink">Everything pink</span> points something out. You will not find it on the real page.
      </p>
      <TheMap />
      <TheList />
      <HowAnEventDevelops />
      <TheDetails />
      <Watches />
    </div>
  )
}

/** Drawings and parts of the page that are only shown. They cannot be clicked or focused. */
function Picture({ children, mark }: { children: ReactNode; mark?: string }) {
  return (
    <div className={`picture panel ${mark ? `mark-${mark}` : ''}`} inert>
      {children}
    </div>
  )
}

function Item({ title, picture, children }: { title: string; picture: ReactNode; children: ReactNode }) {
  return (
    <li>
      {picture}
      <div>
        <h4>{title}</h4>
        <p>{children}</p>
      </div>
    </li>
  )
}

function TheMap() {
  return (
    <section>
      <h3>The map</h3>
      <p>
        This is the whole sky at once, flattened like a map of the world. We see the sky from the inside, so east is on
        the left. The map does not depend on where you are, and half of it is always below your horizon.
      </p>
      <ul className="items">
        <Item
          title="An event"
          picture={
            <MapPicture around={[112, 22]} width={420} events={[{ ...burst, errorRadius: null }, nearbyNeutrino]}>
              <Arrow to={[130, 38]} from={[-60, -30]} label="Light" />
              <Arrow to={[95, 12]} from={[60, 50]} label="Neutrino" />
            </MapPicture>
          }
        >
          The shape and the colour tell you what was detected. An orange circle is light of any kind, from radio waves to
          gamma rays. A green triangle is a neutrino. Gravitational waves are blue diamonds, but you find them only in
          the list, because they have no simple position.
        </Item>
        <Item
          title="The area where the source may be"
          picture={
            <MapPicture around={[130, 32]} width={420} events={[burst]} highlight="region">
              <Arrow to={[130, 38]} from={[90, -45]} label="Best guess" />
              <Arrow to={[131, 28]} from={[-50, 60]} label="Anywhere in here" />
            </MapPicture>
          }
        >
          Many instruments know only roughly where a signal came from. The marker is the best guess, and the real source
          is probably somewhere in the shaded area. A small area means a precise position.
        </Item>
        <Item
          title="A withdrawn event"
          picture={
            <MapPicture around={[212, -34]} width={420} events={[withdrawn]}>
              <Arrow to={[215, -36]} from={[50, -60]} label="Withdrawn" />
            </MapPicture>
          }
        >
          Faded, with a dashed outline. The observatory looked again and took its report back.
        </Item>
        <Item
          title="A watch"
          picture={
            <MapPicture around={[85, 8]} width={420} watches highlight="watch-region">
              <Arrow to={[84, 20]} from={[-50, -45]} label="Your watch" />
            </MapPicture>
          }
        >
          The dotted circle is a part of the sky that you asked to be notified about.
        </Item>
        <Item
          title="The Milky Way"
          picture={
            <MapPicture highlight="milky-way">
              <Arrow to={[190, -62]} from={[10, -130]} label="Our galaxy" />
            </MapPicture>
          }
        >
          The wide band is the disk of our own galaxy, seen from the inside. Events far away from it often come from
          other galaxies.
        </Item>
        <Item
          title="The coordinates"
          picture={
            <MapPicture>
              <SkyLine from={[135, -88]} to={[135, 88]} />
              <SkyLine from={[5, 30]} to={[355, 30]} />
              <Arrow to={[135, -30]} from={[90, 70]} label="Right ascension 9h" />
              <Arrow to={[200, 30]} from={[-60, 90]} label="Declination +30°" />
            </MapPicture>
          }
        >
          The sky has a grid like the one on a globe. Declination is the latitude, from −90° to +90°. Right ascension is
          the longitude, counted in hours from 0 to 24, where one hour is 15°.
        </Item>
      </ul>
    </section>
  )
}

function TheList() {
  const entry = (event: typeof burst, mark: string) => (
    <Picture mark={mark}>
      <EventList events={[event]} now={EXAMPLE_NOW} selectedId={null} onSelect={() => undefined} />
    </Picture>
  )
  const real = { ...burst, simulated: false }
  return (
    <section>
      <h3>The list of events</h3>
      <p>The newest event is at the top. This is what an entry tells you:</p>
      <ul className="items">
        <Item title="Kind of signal" picture={entry({ ...merger, simulated: false }, 'messenger-icon')}>
          The same symbols as on the map. This one stands for gravitational waves.
        </Item>
        <Item title="Name" picture={entry(real, 'event-name')}>
          Usually the kind of event and its date. GRB 260314A is the first gamma-ray burst of 14 March 2026. Until an
          event has a name, you see the number that the observatory gave it.
        </Item>
        <Item title="Time" picture={entry(real, 'event-time')}>
          How long ago the signal reached the detector.
        </Item>
        <Item title="Observatory" picture={entry({ ...merger, simulated: false }, 'event-source')}>
          Who saw it and what was detected. “No position” means that the event is missing on the map. This is always so
          for gravitational waves, whose location has a complicated shape that Skyburst does not draw yet.
        </Item>
        <Item title="Simulated" picture={entry(neutrino, 'badges')}>
          Invented by Skyburst to show how it works. It did not happen.
        </Item>
        <Item title="Test" picture={entry({ ...testNotice, simulated: false }, 'badges')}>
          Sent by an observatory to check its own system. Hidden unless you select “Include test notices”.
        </Item>
        <Item title="Retracted" picture={entry({ ...withdrawn, simulated: false }, 'badges')}>
          Taken back by the observatory, for example because it was noise. The name is crossed out.
        </Item>
      </ul>
    </section>
  )
}

function HowAnEventDevelops() {
  const [step, setStep] = useState(0)
  const stage = stages[step]
  if (!stage) return null
  const { ra, dec, errorRadius } = stage.event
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
      <ul className="items" aria-live="polite">
        <Item
          title={ALERT_TYPES[stage.alertType]}
          picture={
            <MapPicture events={[stage.event]} highlight="region">
              {ra !== null && dec !== null && errorRadius !== null ? (
                <Arrow to={[ra, dec - errorRadius]} from={[-90, 120]} label={stage.pointer} />
              ) : (
                <Label at={[180, 0]}>{stage.pointer}</Label>
              )}
            </MapPicture>
          }
        >
          {stage.explanation}
        </Item>
      </ul>
    </section>
  )
}

const FACTS: Record<string, string> = {
  'Observed by':
    'The observatory and, in brackets, its instrument. H1 and L1 are the two LIGO detectors in Hanford and Livingston, V1 is Virgo in Italy and K1 is KAGRA in Japan.',
  Signal: 'What was detected: light, neutrinos or gravitational waves.',
  Triggered:
    'When the signal reached the detector. Astronomers all over the world use UTC, so no time zone is needed.',
  Position: 'Right ascension and declination, both in degrees. This is where to point a telescope.',
  Uncertainty:
    'The size of the shaded area. The source is inside a circle of this radius in 9 of 10 cases. For comparison, the full Moon is half a degree wide.',
  'Likely source':
    'The most probable cause, if the observatory states one. For gravitational waves, BNS stands for two neutron stars, NSBH for a neutron star and a black hole, BBH for two black holes, and Terrestrial for noise on Earth. For gamma rays, GRB is a gamma-ray burst, SGR a flare of a magnetar, and TGF a flash from a thunderstorm on Earth.',
  'Noise like this':
    'How often chance alone produces a signal this strong. “One every 110 years” is convincing, “one every 20 days” is not.',
}

function TheDetails() {
  const located = stages[2]?.event ?? burst
  const number = (label: string) => <span className="number">{Object.keys(FACTS).indexOf(label) + 1}</span>
  const examples = [...factsOf(located), ...factsOf(merger)]
  return (
    <section>
      <h3>The details of an event</h3>
      <p>Select an event on the map or in the list to see what is known about it. Two examples:</p>
      {[located, merger].map((event) => (
        <Picture key={event.id}>
          <EventFacts event={event} mark={number} />
        </Picture>
      ))}
      <ul className="items">
        {Object.entries(FACTS).map(([label, text]) => (
          <Item
            key={label}
            title={label}
            picture={
              <Picture>
                <dl>
                  <div className="marked">
                    <dt>
                      {number(label)}
                      {label}
                    </dt>
                    <dd>{examples.find((fact) => fact.label === label)?.value}</dd>
                  </div>
                </dl>
              </Picture>
            }
          >
            {text}
          </Item>
        ))}
        <Item
          title="Notices"
          picture={
            <Picture mark="history">
              <NoticeHistory eventId={located.id} revisions={exampleRevisions} />
            </Picture>
          }
        >
          Everything the observatory sent about this event, with a link to the original message. Besides “First notice”
          and “Update” you may find “Seen again”, when a known source was detected once more, and “Retraction”, when the
          report was withdrawn.
        </Item>
        <Item
          title="Possibly related"
          picture={
            <Picture mark="related">
              <RelatedEvents related={exampleRelated} onSelect={() => undefined} />
            </Picture>
          }
        >
          Events that other observatories reported within 500 seconds and that may come from the same place. In 2017 such
          a match showed that colliding neutron stars cause gamma-ray bursts. Most matches are only coincidences.
        </Item>
      </ul>
    </section>
  )
}

function Watches() {
  return (
    <section>
      <h3>Watches and notifications</h3>
      {DEMO && <p>This demo has no watches. The full version of Skyburst offers them on the live page.</p>}
      <ul className="items">
        <Item
          title="What a watch does"
          picture={
            <MapPicture around={[108, 18]} width={480} watches events={[{ ...burst, errorRadius: null }, nearbyNeutrino]}>
              <Arrow to={[95, 12]} from={[-60, 60]} label="You are notified" />
              <Arrow to={[130, 38]} from={[50, -20]} label="Outside, no message" />
            </MapPicture>
          }
        >
          A watch tells Skyburst what you are interested in: one kind of signal, one part of the sky, or both. This one,
          with RA 85, Dec 5 and radius 15, covers most of the constellation Orion.
        </Item>
        <li>
          <Picture mark="watch-panel">
            <WatchPanel
              watches={[exampleWatch]}
              notifications={[exampleNotification]}
              selected={null}
              now={EXAMPLE_NOW}
              onChange={() => undefined}
              onSelect={() => undefined}
            />
          </Picture>
          <div>
            <h4>
              <span className="number">1</span>Your watches
            </h4>
            <p>
              Every watch is listed here until you remove it. You need no account, because your watches belong to this
              browser.
            </p>
            <h4>
              <span className="number">2</span>Adding a watch
            </h4>
            <p>
              Give it a name and choose a signal, a position or both. If an event is selected on the live page, you can
              copy its position into the form.
            </p>
            <h4>
              <span className="number">3</span>Notifications
            </h4>
            <p>When a notice matches a watch, it appears here. Click on it to open the event.</p>
          </div>
        </li>
      </ul>
      <p>
        To find out what the events themselves are, continue with the <Link to="/encyclopedia">encyclopedia</Link>.
      </p>
    </section>
  )
}
