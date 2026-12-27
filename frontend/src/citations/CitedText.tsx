import { parseCitations } from './citations'

/** Paragraphs whose citations link to the entries of a source list on the same page. */
export function CitedText({ paragraphs, numbers }: { paragraphs: string[]; numbers: Map<string, number> }) {
  return paragraphs.map((paragraph) => (
    <p key={paragraph}>
      {parseCitations(paragraph).map((part, index) =>
        'text' in part ? (
          part.text
        ) : (
          <a key={index} className="citation" href={`#source-${part.citation}`}>
            [{numbers.get(part.citation)}]
          </a>
        ),
      )}
    </p>
  ))
}
