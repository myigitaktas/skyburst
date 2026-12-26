package io.skyburst.events.event;

import io.skyburst.contract.Messenger;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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

    private final EventService events;

    EventController(EventService events) {
        this.events = events;
    }

    @GetMapping
    EventPage list(
            @RequestParam(required = false) Messenger messenger,
            @RequestParam(required = false) String mission,
            @RequestParam(defaultValue = "false") boolean includeTests,
            @RequestParam(defaultValue = "50") @Min(1) @Max(200) int limit,
            @RequestParam(required = false) String after) {
        return events.findNewest(new EventQuery(messenger, mission, includeTests, limit, parseCursor(after)));
    }

    @GetMapping("/{id}")
    EventDetail detail(@PathVariable UUID id) {
        return events.findDetail(id).orElseThrow(EventController::notFound);
    }

    /** The notice as the observatory worded it, except that embedded sky maps were removed. */
    @GetMapping(path = "/{id}/revisions/{revisionId}/raw", produces = MediaType.APPLICATION_JSON_VALUE)
    String raw(@PathVariable UUID id, @PathVariable long revisionId) {
        return events.findRawNotice(id, revisionId).orElseThrow(EventController::notFound);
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
