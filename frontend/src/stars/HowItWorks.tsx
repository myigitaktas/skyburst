import { Link } from 'react-router'
import { CitedText } from '../citations/CitedText'
import { SourceList } from '../citations/SourceList'
import { numberSources } from '../citations/citations'
import { explanation, sources } from './explanation'

const numbers = numberSources(explanation)

export function HowItWorks() {
  return (
    <section>
      <h3>How this is calculated</h3>
      <CitedText paragraphs={explanation} numbers={numbers} />
      <p>
        More about what a dying star sends out: <Link to="/encyclopedia/supernova-neutrinos">supernova neutrinos</Link> and{' '}
        <Link to="/encyclopedia/gamma-ray-bursts">gamma-ray bursts</Link>.
      </p>
      <SourceList sources={sources} numbers={numbers} accessed="28 December 2026" />
    </section>
  )
}
