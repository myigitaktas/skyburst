package io.skyburst.events.source;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class SourceController {

    private final SourceService source;

    SourceController(SourceService source) {
        this.source = source;
    }

    @GetMapping("/api/source")
    SourceStatus status() {
        return source.status();
    }
}
