package io.skyburst.events.event;

import io.skyburst.events.stream.StreamHub;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/** Tells every service instance, and through them every browser, that an event changed. */
@Component
class EventAnnouncer {

    private static final Logger log = LoggerFactory.getLogger(EventAnnouncer.class);

    private final EventPageCache cache;
    private final StringRedisTemplate redis;

    EventAnnouncer(EventPageCache cache, StringRedisTemplate redis) {
        this.cache = cache;
        this.redis = redis;
    }

    @TransactionalEventListener
    void afterCommit(EventChanged change) {
        try {
            cache.invalidate(); // first, so that whoever reacts to the announcement reads fresh data
            redis.convertAndSend(StreamHub.CHANNEL, change.eventId().toString());
        } catch (DataAccessException e) {
            // The notice is stored. Pages expire on their own and browsers also refresh periodically.
            log.warn("Event {} was not announced: {}", change.eventId(), e.getMessage());
        }
    }
}
