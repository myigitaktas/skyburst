import { Link, useParams, useSearchParams } from 'react-router'
import { CitedText } from '../citations/CitedText'
import { SourceList } from '../citations/SourceList'
import { numberSources } from '../citations/citations'
import { allParagraphs, type Article } from './article'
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
      <CitedText paragraphs={article.short} numbers={numbers} />
      {Drawing && <Drawing />}
      {detailed &&
        article.detailed.map((section) => (
          <section key={section.heading}>
            <h3>{section.heading}</h3>
            <CitedText paragraphs={section.paragraphs} numbers={numbers} />
          </section>
        ))}
      <h3>On this website</h3>
      <CitedText paragraphs={[article.inSkyburst]} numbers={numbers} />
      {article.simulator && (
        <p>
          <Link to="/star-simulator">Open the star simulator</Link>
        </p>
      )}
      <SourceList sources={article.sources} numbers={numbers} accessed={article.accessed} />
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
