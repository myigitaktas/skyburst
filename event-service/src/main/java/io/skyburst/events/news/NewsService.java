package io.skyburst.events.news;

import java.io.IOException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
class NewsService {

    private static final Logger log = LoggerFactory.getLogger(NewsService.class);
    private static final int PAGE_SIZE = 40;

    private final NewsProperties properties;
    private final FeedClient client;
    private final NewsRepository repository;

    NewsService(NewsProperties properties, FeedClient client, NewsRepository repository) {
        this.properties = properties;
        this.client = client;
        this.repository = repository;
    }

    List<NewsItem> findNewest() {
        return repository.findNewest(PAGE_SIZE);
    }

    /** A feed that fails is skipped. What it delivered before stays available, and the next visit tries again. */
    @Scheduled(fixedDelayString = "${skyburst.news.interval}")
    void refresh() throws InterruptedException {
        for (NewsProperties.Feed feed : properties.feeds()) {
            try {
                List<NewsItem> items = FeedParser.parse(client.download(feed.url()), feed);
                items.forEach(repository::save);
                log.info("Read {} articles from {}", items.size(), feed.source());
            } catch (IOException | RuntimeException e) {
                log.warn("Could not read the news of {}: {}", feed.source(), e.toString());
            }
        }
    }
}
