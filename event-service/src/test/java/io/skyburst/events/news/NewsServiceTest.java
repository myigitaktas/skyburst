package io.skyburst.events.news;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;

class NewsServiceTest {

    @Test
    void failingFeedDoesNotStopTheOthers() throws Exception {
        URI broken = URI.create("https://example.org/broken");
        URI working = URI.create("https://example.org/working");
        FeedClient client = mock();
        NewsRepository repository = mock();
        when(client.download(broken)).thenThrow(new IOException("offline"));
        when(client.download(working)).thenReturn("""
                <rss><channel><item>
                  <title>News</title>
                  <link>https://example.org/news</link>
                  <pubDate>Fri, 18 Dec 2026 12:00:00 GMT</pubDate>
                </item></channel></rss>
                """.getBytes(StandardCharsets.UTF_8));
        var properties = new NewsProperties(Duration.ofHours(1), List.of(
                new NewsProperties.Feed("Broken", broken, null),
                new NewsProperties.Feed("Working", working, null)));

        new NewsService(properties, client, repository).refresh();

        verify(repository).save(any());
    }
}
