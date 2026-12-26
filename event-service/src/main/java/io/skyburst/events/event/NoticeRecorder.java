package io.skyburst.events.event;

import io.skyburst.contract.NormalizedNotice;
import java.util.List;
import java.util.OptionalLong;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Applies a notice: stores the revision, updates the event and lets other parts of the service react, all in one
 * transaction.
 */
@Service
public class NoticeRecorder {

    private final EventRepository events;
    private final ApplicationEventPublisher publisher;

    NoticeRecorder(EventRepository events, ApplicationEventPublisher publisher) {
        this.events = events;
        this.publisher = publisher;
    }

    /** Returns false if the notice was already stored. */
    @Transactional
    public boolean record(NormalizedNotice notice) {
        UUID eventId = events.lockEvent(notice);
        OptionalLong revisionId = events.addRevision(eventId, notice);
        if (revisionId.isPresent()) {
            List<NormalizedNotice> history =
                    events.findRevisions(eventId).stream().map(Revision::notice).toList();
            SkyEvent event = EventProjection.project(eventId, history);
            events.update(event);
            publisher.publishEvent(new EventRevised(event, revisionId.getAsLong()));
        }
        // Also announced for duplicates: the first delivery may have crashed after commit, before announcing.
        publisher.publishEvent(new EventChanged(eventId));
        return revisionId.isPresent();
    }
}
