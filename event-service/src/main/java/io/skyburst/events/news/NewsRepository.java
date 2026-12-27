package io.skyburst.events.news;

import static io.skyburst.events.SqlTime.fromSql;
import static io.skyburst.events.SqlTime.toSql;

import java.net.URI;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class NewsRepository {

    private final JdbcClient jdbc;

    NewsRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** Publishers correct their articles, so a known link gets the latest texts. */
    void save(NewsItem item) {
        jdbc.sql("""
                INSERT INTO news_item (link, source, title, summary, published_at)
                VALUES (:link, :source, :title, :summary, :publishedAt)
                ON CONFLICT (link) DO UPDATE
                SET title = excluded.title, summary = excluded.summary, published_at = excluded.published_at
                """)
                .param("link", item.link().toString())
                .param("source", item.source())
                .param("title", item.title())
                .param("summary", item.summary())
                .param("publishedAt", toSql(item.publishedAt()))
                .update();
    }

    List<NewsItem> findNewest(int limit) {
        return jdbc.sql("SELECT * FROM news_item ORDER BY published_at DESC, link LIMIT :limit")
                .param("limit", limit)
                .query((row, n) -> new NewsItem(
                        row.getString("source"),
                        row.getString("title"),
                        row.getString("summary"),
                        URI.create(row.getString("link")),
                        fromSql(row, "published_at")))
                .list();
    }
}
