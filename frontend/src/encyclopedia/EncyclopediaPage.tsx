import { Link } from 'react-router'
import type { Article } from './article'
import { eventArticles, starArticles } from './articles'
import { fromDetectorToMap } from './articles/fromDetectorToMap'
import { pictures } from './images'

export function EncyclopediaPage() {
  return (
    <div className="reading overview">
      <h2 className="page-title">Encyclopedia</h2>
      <p>
        What the events on the map are, how they are observed, and what the stars behind them are like. Every article has a short
        version and a detailed one, with sources.
      </p>
      <h3>Kinds of events</h3>
      <ul className="article-cards">
        {eventArticles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </ul>
      <h3>Stars and what they leave behind</h3>
      <ul className="article-cards">
        {starArticles.map((article) => (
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
        <img src={pictures[article.slug]?.file} alt="" width={1200} height={800} loading="lazy" />
        <strong>{article.title}</strong>
        <span>{article.teaser}</span>
      </Link>
    </li>
  )
}
