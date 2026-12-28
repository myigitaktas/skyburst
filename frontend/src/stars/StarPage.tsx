import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ClockExperiment } from './ClockExperiment'
import { HowItWorks } from './HowItWorks'
import { LogSlider } from './LogSlider'
import { OrbitView } from './OrbitView'
import { PlanetCard } from './PlanetCard'
import { examples, solarSystem, type Example } from './examples'
import { PHASES, celsius, number, years } from './format'
import { MAX_PLANETS, type Planet } from './planet'
import { simulate, type Moment, type Simulation } from './simulate'
import { BLACK_HOLE_FROM, MAX_STAR_MASS, MIN_STAR_MASS, type Collapse, type StarState } from './starLife'

const SECONDS_FOR_A_LIFE = 60
const SUN_AGE = 4.57e9
const UNIVERSE_AGE = 1.38e10

const lessMovement = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export function StarPage() {
  const [system, setSystem] = useState<Example>(solarSystem)
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [moving] = useState(() => !lessMovement())
  const { starMass, collapse, planets } = system
  const simulation = useMemo(() => simulate(starMass, planets, collapse), [starMass, planets, collapse])

  const running = playing && progress < 1
  useEffect(() => {
    if (!running) return
    let last: number | null = null
    let frame = requestAnimationFrame(function advance(now) {
      const passed = last === null ? 0 : (now - last) / 1000
      last = now
      setProgress((current) => Math.min(1, current + passed / SECONDS_FOR_A_LIFE))
      frame = requestAnimationFrame(advance)
    })
    return () => cancelAnimationFrame(frame)
  }, [running])

  const step = Math.min(simulation.stars.length - 1, Math.round(progress * simulation.stars.length))
  const star = simulation.stars[step]
  if (!star) return null

  /** A changed system is no longer the example it came from. */
  const change = (part: Partial<Example>) => setSystem({ ...system, title: '', ...part })
  const changePlanets = (next: Planet[]) => change({ planets: next })

  function choose(example: Example) {
    setSystem(example)
    setProgress(0)
    setPlaying(false)
  }

  function goTo(next: number) {
    setProgress(next)
    setPlaying(false)
  }

  function play() {
    if (progress >= 1) setProgress(0)
    setPlaying(true)
  }

  return (
    <div className="reading star-page">
      <h2 className="page-title">Star simulator</h2>
      <p>
        Many flashes on the <Link to="/">sky map</Link> are the last sign of a dying star. Build a star with planets, let
        it live its whole life and see which planets make it. The results are simplified estimates.
      </p>
      <div className="version-switch" role="group" aria-label="Examples">
        {examples.map((example) => (
          <button
            key={example.title}
            type="button"
            aria-pressed={system.title === example.title}
            onClick={() => choose(example)}
          >
            {example.title}
          </button>
        ))}
      </div>

      <div className="star-layout">
        <div>
          <OrbitView simulation={simulation} step={step} moving={moving} />
          <p className="muted">
            Seen from above. Large distances are squeezed together, and planets are drawn far too big.
            <span className="zone-key" /> Water could be liquid here.
          </p>
        </div>
        <div>
          <div className="replay-controls">
            <button type="button" className="play" onClick={running ? () => setPlaying(false) : play}>
              {running ? 'Pause' : 'Play'}
            </button>
            <button type="button" disabled={progress === 0} onClick={() => goTo(0)}>
              Back to the start
            </button>
          </div>
          <Timeline simulation={simulation} star={star} progress={progress} onChange={goTo} />
          <StarFacts star={star} />
          <LogSlider
            label="Mass of the star at birth"
            min={MIN_STAR_MASS}
            max={MAX_STAR_MASS}
            value={starMass}
            text={`${number(starMass)} × Sun`}
            onChange={(mass) => change({ starMass: mass })}
          />
          {starMass >= BLACK_HOLE_FROM && (
            <label className="collapse">
              How the black hole forms
              <select value={collapse} onChange={(event) => change({ collapse: event.target.value as Collapse })}>
                <option value="explosion">With an explosion</option>
                <option value="quiet">Quietly, the star just disappears</option>
              </select>
            </label>
          )}
          <Moments simulation={simulation} starMass={starMass} step={step} onSelect={goTo} />
        </div>
      </div>

      <section>
        <h3>The planets now</h3>
        <ul className="planet-cards">
          {simulation.planets.map((story, index) => (
            <PlanetCard
              key={story.planet.id}
              story={story}
              star={star}
              step={step}
              onChange={(planet) => changePlanets(planets.with(index, planet))}
              onRemove={() => changePlanets(planets.toSpliced(index, 1))}
            />
          ))}
        </ul>
        <div className="replay-controls">
          <button
            type="button"
            disabled={planets.length >= MAX_PLANETS}
            onClick={() => changePlanets([...planets, newPlanet(planets)])}
          >
            Add a planet
          </button>
          {planets.length >= MAX_PLANETS && <span className="muted">Five planets are the limit. Remove one to add another.</span>}
        </div>
      </section>
      <ClockExperiment life={simulation.life} />
      <HowItWorks />
    </div>
  )
}

function newPlanet(planets: Planet[]): Planet {
  const id = Math.max(-1, ...planets.map((planet) => planet.id)) + 1
  return { id, name: `Planet ${id + 1}`, type: 'ocean', mass: 1, distance: 2, field: 'earth' }
}

interface TimelineProps {
  simulation: Simulation
  star: StarState
  progress: number
  onChange: (progress: number) => void
}

function Timeline({ simulation: { life }, star, progress, onChange }: TimelineProps) {
  return (
    <div className="timeline">
      <p>
        <strong>{PHASES[star.phase]}</strong>
        <span>{years(star.age)} after its birth</span>
      </p>
      <input
        type="range"
        min={0}
        max={1}
        step={0.0025}
        value={progress}
        aria-label="Age of the star"
        aria-valuetext={`${PHASES[star.phase]}, ${years(star.age)}`}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className="phases" aria-hidden="true">
        {life.phases.map((phase) => (
          <span key={phase.kind} className={phase.kind === star.phase ? 'current' : undefined} style={{ flexGrow: 100 * phase.share }} />
        ))}
      </div>
      <p className="muted">
        Eventful times are stretched.
        {star.age > UNIVERSE_AGE && ' The universe is only 13.8 billion years old, so no star has come this far yet.'}
      </p>
    </div>
  )
}

function StarFacts({ star }: { star: StarState }) {
  const facts = [
    ['Mass now', `${number(star.mass)} × Sun`],
    ['Width', star.radius < 0.001 ? `${number(star.radius * 1_391_400)} km` : `${number(star.radius)} × Sun`],
    ['Brightness', star.luminosity > 0 ? `${number(star.luminosity)} × Sun` : 'None'],
    ['Surface', star.temperature === null ? 'None' : celsius(star.temperature)],
  ]
  return (
    <dl className="star-facts">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

interface MomentsProps {
  simulation: Simulation
  starMass: number
  step: number
  onSelect: (progress: number) => void
}

function Moments({ simulation: { moments, stars }, starMass, step, onSelect }: MomentsProps) {
  const all: Moment[] = [...moments]
  if (starMass === 1) {
    const today = stars.findIndex((star) => star.age >= SUN_AGE)
    const next = all.findIndex((moment) => moment.progress * stars.length > today)
    all.splice(next, 0, { progress: today / stars.length, age: SUN_AGE, text: 'The Sun today', planet: null })
  }
  const reached = all.findLastIndex((moment) => Math.round(moment.progress * stars.length) <= step)
  const list = useRef<HTMLOListElement>(null)
  // Keeps the latest moment in view while the star is playing. Scrolls only the list, never the page.
  useEffect(() => {
    const entry = list.current?.children[reached]
    if (!list.current || !(entry instanceof HTMLElement)) return
    list.current.scrollTop = entry.offsetTop - (list.current.clientHeight - entry.offsetHeight) / 2
  }, [reached])
  return (
    <div>
      <h3>What happens</h3>
      <ol className="steps moments" ref={list}>
        {all.map(({ progress, age, text, planet }, index) => (
          <li key={`${planet} ${text}`}>
            <button type="button" aria-current={index === reached ? 'step' : undefined} onClick={() => onSelect(progress)}>
              <span className="when">{age === 0 ? 'At birth' : years(age)}</span>
              {planet !== null && <strong>{planet || 'Unnamed planet'}</strong>} {text}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
