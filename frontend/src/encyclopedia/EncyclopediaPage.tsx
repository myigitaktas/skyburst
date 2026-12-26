import { Link } from 'react-router'
import type { Article } from './article'
import { eventArticles } from './articles'
import { fromDetectorToMap } from './articles/fromDetectorToMap'

export function EncyclopediaPage() {
  return (
    <div className="reading">
      <h2 className="page-title">Encyclopedia</h2>
      <p>
        What the events on the map are, how people discovered them and how they are observed. Every article has a short
        version and a detailed one, with sources.
      </p>
      <h3>Kinds of events</h3>
      <ul className="article-cards">
        {eventArticles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </ul>
      <h3>Behind the map</h3>
      <ul className="article-cards">
        <ArticleCard article={fromDetectorToMap} />
      </ul>
    </div>
  )
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <li>
      <Link to={article.slug}>
        <strong>{article.title}</strong>
        <span>{article.teaser}</span>
      </Link>
    </li>
  )
}
