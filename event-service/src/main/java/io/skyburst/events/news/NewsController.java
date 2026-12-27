package io.skyburst.events.news;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class NewsController {

    private final NewsService news;

    NewsController(NewsService news) {
        this.news = news;
    }

    @GetMapping("/api/news")
    List<NewsItem> newest() {
        return news.findNewest();
    }
}
