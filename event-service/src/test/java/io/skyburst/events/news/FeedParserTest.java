package io.skyburst.events.news;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

class FeedParserTest {

    private static final String ARTICLE = """
            <item>
              <title>Star &amp; planet</title>
              <link>https://example.org/star</link>
              <pubDate>Fri, 18 Dec 2026 12:00:00 +0100</pubDate>
              <category><![CDATA[Astrophysics]]></category>
              <description><![CDATA[<p>A <b>star</b>&nbsp;was found.</p><script>x</script>]]></description>
            </item>
            """;

    @Test
    void readsAnArticleAsPlainText() {
        assertThat(parse(ARTICLE, null)).containsExactly(new NewsItem(
                "Example",
                "Star & planet",
                "A star was found. x",
                URI.create("https://example.org/star"),
                Instant.parse("2026-12-18T11:00:00Z")));
    }

    @Test
    void keepsOnlyTheWantedCategory() {
        assertThat(parse(ARTICLE, "Astrophysics")).hasSize(1);
        assertThat(parse(ARTICLE, "Mars")).isEmpty();
    }

    @Test
    void skipsArticlesWithoutSafeLinkOrDate() {
        assertThat(parse(ARTICLE.replace("https://example.org/star", "javascript:alert(1)"), null)).isEmpty();
        assertThat(parse(ARTICLE.replace("https://example.org/star", "http://example.org/star"), null)).isEmpty();
        assertThat(parse(ARTICLE.replace("Fri, 18 Dec 2026 12:00:00 +0100", "yesterday"), null)).isEmpty();
    }

    @Test
    void shortensLongSummariesBetweenWords() {
        String summary = parse(ARTICLE.replace("was found", "was found ".repeat(100)), null).getFirst().summary();

        assertThat(summary).hasSizeLessThanOrEqualTo(400).endsWith("found…");
    }

    @Test
    void marksTextsThatThePublisherHasCut() {
        String article = ARTICLE.replace("was found.</p><script>x</script>", "was [&#8230;]</p>");

        assertThat(parse(article, null).getFirst().summary()).isEqualTo("A star was…");
    }

    @Test
    void rejectsDocumentTypes() {
        byte[] feed = "<!DOCTYPE rss [<!ENTITY x SYSTEM \"file:///etc/passwd\">]><rss>&x;</rss>"
                .getBytes(StandardCharsets.UTF_8);

        assertThatIllegalArgumentException().isThrownBy(() -> FeedParser.parse(feed, settings(null)));
    }

    private static List<NewsItem> parse(String articles, String category) {
        String feed = "<rss version=\"2.0\"><channel>" + articles + "</channel></rss>";
        return FeedParser.parse(feed.getBytes(StandardCharsets.UTF_8), settings(category));
    }

    private static NewsProperties.Feed settings(String category) {
        return new NewsProperties.Feed("Example", URI.create("https://example.org/feed"), category);
    }
}
