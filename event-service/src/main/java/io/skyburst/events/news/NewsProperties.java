package io.skyburst.events.news;

import java.net.URI;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * @param interval time between two visits of the feeds
 * @param feeds    feeds to read, none to switch the news off
 */
@ConfigurationProperties("skyburst.news")
record NewsProperties(Duration interval, @DefaultValue List<Feed> feeds) {

    /**
     * @param source   publisher, shown next to each headline
     * @param category if set, only articles with this category are kept
     */
    record Feed(String source, URI url, String category) {
    }
}
