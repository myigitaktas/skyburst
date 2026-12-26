package io.skyburst.events.event;

import io.skyburst.contract.Messenger;
import io.skyburst.events.SkyburstProperties;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/events")
class EventController {

    private final EventRepository events;
    private final EventPageCache cache;
    private final SkyburstProperties properties;

    EventController(EventRepository events, EventPageCache cache, SkyburstProperties properties) {
        this.events = events;
        this.cache = cache;
        this.properties = properties;
    }

    @GetMapping
    EventPage list(
            @RequestParam(required = false) Messenger messenger,
            @RequestParam(required = false) String mission,
            @RequestParam(defaultValue = "false") boolean includeTests,
            @RequestParam(defaultValue = "50") @Min(1) @Max(200) int limit,
            @RequestParam(required = false) String after) {
        var query = new EventQuery(messenger, mission, includeTests, limit, parseCursor(after));
        return cache.get(query, () -> load(query));
    }

    @GetMapping("/{id}")
    EventDetail detail(@PathVariable UUID id) {
        SkyEvent event = events.find(id).orElseThrow(EventController::notFound);
        List<SkyEvent> closeInTime = events.findCloseInTime(event, properties.related().window());
        return new EventDetail(
                event,
                events.findRevisions(id).stream().map(EventDetail.RevisionView::of).toList(),
                RelatedEvents.among(event, closeInTime));
    }

    /** The notice as the observatory worded it, except that embedded sky maps were removed. */
    @GetMapping(path = "/{id}/revisions/{revisionId}/raw", produces = MediaType.APPLICATION_JSON_VALUE)
    String raw(@PathVariable UUID id, @PathVariable long revisionId) {
        return events.findRawPayload(id, revisionId).orElseThrow(EventController::notFound);
    }

    private EventPage load(EventQuery query) {
        List<SkyEvent> page = events.findNewest(query);
        boolean mayHaveMore = page.size() == query.limit();
        return new EventPage(page, mayHaveMore ? Cursor.after(page.getLast()).toString() : null);
    }

    private static Cursor parseCursor(String after) {
        try {
            return after == null ? null : Cursor.parse(after);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage(), e);
        }
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
}
