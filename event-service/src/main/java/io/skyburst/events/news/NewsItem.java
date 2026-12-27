package io.skyburst.events.news;

import java.net.URI;
import java.time.Instant;

record NewsItem(String source, String title, String summary, URI link, Instant publishedAt) {
}
