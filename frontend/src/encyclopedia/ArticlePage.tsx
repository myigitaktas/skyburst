import { Link, useParams, useSearchParams } from 'react-router'
import { allParagraphs, citedKeys, parseCitations, type Article, type Source } from './article'
import { articles } from './articles'
import { figures } from './figures'
import { pictures, type Picture } from './images'

export function ArticlePage() {
  const { slug } = useParams()
  const article = articles.find((candidate) => candidate.slug === slug)
  return article ? (
    <ArticleView key={article.slug} article={article} />
  ) : (
    <p>
      There is no such article. <Link to="/encyclopedia">Back to the encyclopedia</Link>
    </p>
  )
}

function ArticleView({ article }: { article: Article }) {
  const [address, setAddress] = useSearchParams()
  const detailed = address.get('version') === 'detailed'
  const Drawing = figures[article.slug]
  const picture = pictures[article.slug]
  const visible = detailed ? allParagraphs(article) : [...article.short, article.inSkyburst]
  const numbers = numberSources(visible)

  return (
    <article className="reading">
      <Link to="/encyclopedia">Encyclopedia</Link>
      <h2 className="page-title">{article.title}</h2>
      <p className="teaser">{article.teaser}</p>
      <div className="version-switch" role="group" aria-label="Length of the article">
        <button type="button" aria-pressed={!detailed} onClick={() => setAddress({}, { replace: true })}>
          Short
        </button>
        <button
          type="button"
          aria-pressed={detailed}
          onClick={() => setAddress({ version: 'detailed' }, { replace: true })}
        >
          Detailed
        </button>
      </div>

      {picture && <CreditedPicture picture={picture} />}
      <Paragraphs paragraphs={article.short} numbers={numbers} />
      {Drawing && <Drawing />}
      {detailed &&
        article.detailed.map((section) => (
          <section key={section.heading}>
            <h3>{section.heading}</h3>
            <Paragraphs paragraphs={section.paragraphs} numbers={numbers} />
          </section>
        ))}
      <h3>On this website</h3>
      <Paragraphs paragraphs={[article.inSkyburst]} numbers={numbers} />
      <SourceList sources={article.sources} numbers={numbers} />
    </article>
  )
}

function CreditedPicture({ picture }: { picture: Picture }) {
  return (
    <figure className="figure">
      <img src={picture.file} alt={picture.description} width={1200} height={800} />
      <figcaption>
        <span>
          {picture.caption} Image, cropped:{' '}
          <a href={picture.page} target="_blank" rel="noreferrer">
            {picture.credit}
          </a>
        </span>
      </figcaption>
    </figure>
  )
}

/** Numbers the sources in the order in which the visible text mentions them. */
function numberSources(paragraphs: string[]): Map<string, number> {
  return new Map([...new Set(citedKeys(paragraphs))].map((key, index) => [key, index + 1]))
}

function Paragraphs({ paragraphs, numbers }: { paragraphs: string[]; numbers: Map<string, number> }) {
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

const ACCESSED = '26 December 2026'

function SourceList({ sources, numbers }: { sources: Record<string, Source>; numbers: Map<string, number> }) {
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
                . {source.publisher}. Accessed {ACCESSED}.
              </li>
            )
          )
        })}
      </ol>
    </section>
  )
}

const withFullStop = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)
