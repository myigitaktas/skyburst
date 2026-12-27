package io.skyburst.events.news;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Import;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@Testcontainers
@JdbcTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(NewsRepository.class)
class NewsRepositoryTest {

    @Container
    @ServiceConnection
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:17-alpine");

    @Autowired
    private NewsRepository repository;

    @Test
    void listsTheNewestFirst() {
        NewsItem older = item("older", "Older", "2026-12-01T00:00:00Z");
        NewsItem newer = item("newer", "Newer", "2026-12-02T00:00:00Z");
        repository.save(older);
        repository.save(newer);

        assertThat(repository.findNewest(10)).containsExactly(newer, older);
        assertThat(repository.findNewest(1)).containsExactly(newer);
    }

    @Test
    void replacesACorrectedArticle() {
        repository.save(item("same", "Tpyo", "2026-12-01T00:00:00Z"));
        NewsItem corrected = item("same", "Typo", "2026-12-01T00:00:00Z");
        repository.save(corrected);

        assertThat(repository.findNewest(10)).containsExactly(corrected);
    }

    private static NewsItem item(String path, String title, String publishedAt) {
        return new NewsItem(
                "Example", title, "Summary", URI.create("https://example.org/" + path), Instant.parse(publishedAt));
    }
}
