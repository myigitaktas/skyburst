package io.skyburst.events.news;

import java.io.ByteArrayInputStream;
import java.net.URI;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import javax.xml.parsers.DocumentBuilderFactory;
import org.springframework.web.util.HtmlUtils;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

/**
 * Reads the articles of an RSS feed. Feeds come from outside, so nothing in them is trusted: markup is removed,
 * texts are shortened and only https links are kept.
 */
final class FeedParser {

    private static final int MAX_TITLE = 200;
    private static final int MAX_SUMMARY = 400;

    private FeedParser() {
    }

    static List<NewsItem> parse(byte[] feed, NewsProperties.Feed settings) {
        NodeList articles = read(feed).getElementsByTagName("item");
        List<NewsItem> items = new ArrayList<>();
        for (int i = 0; i < articles.getLength(); i++) {
            Element article = (Element) articles.item(i);
            if (settings.category() == null || texts(article, "category").contains(settings.category())) {
                toItem(article, settings.source()).ifPresent(items::add);
            }
        }
        return items;
    }

    private static Element read(byte[] feed) {
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            // Without document types there are no external entities and no entity expansion attacks.
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            return factory.newDocumentBuilder().parse(new ByteArrayInputStream(feed)).getDocumentElement();
        } catch (Exception e) {
            throw new IllegalArgumentException("Not a readable feed", e);
        }
    }

    private static Optional<NewsItem> toItem(Element article, String source) {
        String title = plain(first(article, "title"), MAX_TITLE);
        Optional<URI> link = httpsLink(first(article, "link"));
        Optional<Instant> published = time(first(article, "pubDate"));
        if (title.isEmpty() || link.isEmpty() || published.isEmpty()) {
            return Optional.empty();
        }
        String summary = plain(first(article, "description"), MAX_SUMMARY);
        return Optional.of(new NewsItem(source, title, summary, link.get(), published.get()));
    }

    private static String first(Element article, String name) {
        return texts(article, name).stream().findFirst().orElse("");
    }

    private static List<String> texts(Element article, String name) {
        NodeList elements = article.getElementsByTagName(name);
        return IntStream.range(0, elements.getLength())
                .mapToObj(i -> elements.item(i).getTextContent().strip())
                .toList();
    }

    private static String plain(String html, int maxLength) {
        String text = HtmlUtils.htmlUnescape(html.replaceAll("<[^>]*>", " "))
                .replaceAll("[\\s\\u00a0]+", " ")
                .strip()
                .replaceFirst(" ?\\[…]$", "…"); // how WordPress marks a text that it has cut
        if (text.length() <= maxLength) {
            return text;
        }
        int end = text.lastIndexOf(' ', maxLength - 1);
        return text.substring(0, end > 0 ? end : maxLength - 1) + "…";
    }

    private static Optional<URI> httpsLink(String link) {
        try {
            URI uri = URI.create(link);
            return "https".equals(uri.getScheme()) && uri.getHost() != null ? Optional.of(uri) : Optional.empty();
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    private static Optional<Instant> time(String rfc1123) {
        try {
            return Optional.of(ZonedDateTime.parse(rfc1123, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant());
        } catch (DateTimeException e) {
            return Optional.empty();
        }
    }
}
