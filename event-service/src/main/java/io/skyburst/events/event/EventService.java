package io.skyburst.events.event;

import io.skyburst.events.SkyburstProperties;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Answers questions about stored events. */
@Service
class EventService {

    private final EventRepository events;
    private final EventPageCache cache;
    private final Duration relatedWindow;

    EventService(EventRepository events, EventPageCache cache, SkyburstProperties properties) {
        this.events = events;
        this.cache = cache;
        this.relatedWindow = properties.related().window();
    }

    EventPage findNewest(EventQuery query) {
        return cache.get(query, () -> load(query));
    }

    @Transactional(readOnly = true)
    Optional<EventDetail> findDetail(UUID id) {
        return events.find(id).map(event -> new EventDetail(
                event,
                events.findRevisions(id).stream().map(EventDetail.RevisionView::of).toList(),
                RelatedEvents.among(event, events.findCloseInTime(event, relatedWindow))));
    }

    Optional<String> findRawNotice(UUID eventId, long revisionId) {
        return events.findRawPayload(eventId, revisionId);
    }

    private EventPage load(EventQuery query) {
        List<SkyEvent> page = events.findNewest(query);
        boolean mayHaveMore = page.size() == query.limit();
        return new EventPage(page, mayHaveMore ? Cursor.after(page.getLast()).toString() : null);
    }
}
