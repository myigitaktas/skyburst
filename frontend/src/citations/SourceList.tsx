import type { Source } from './citations'

interface Props {
  sources: Record<string, Source>
  /** The sources to list, with their numbers in the text. */
  numbers: Map<string, number>
  /** The day on which the sources were last read. */
  accessed: string
}

export function SourceList({ sources, numbers, accessed }: Props) {
  if (numbers.size === 0) return null
  return (
    <section className="sources">
      <h3>Sources</h3>
      <ol>
        {[...numbers.keys()].map((key) => {
          const source = sources[key]
          return (
            source && (
              <li key={key} id={`source-${key}`}>
                {withFullStop(source.authors)} {source.year && `(${source.year}). `}
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
                . {source.publisher}. Accessed {accessed}.
              </li>
            )
          )
        })}
      </ol>
    </section>
  )
}

const withFullStop = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)
