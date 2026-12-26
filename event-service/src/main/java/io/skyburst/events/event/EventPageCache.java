package io.skyburst.events.event;

import java.time.Duration;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/**
 * Shares event list pages between service instances.
 *
 * <p>After an announcement every connected browser asks for the same page at once. Keys contain a version that
 * is raised after each change, so a page that was read from the database just before a change can only be stored
 * under the old version, where nobody looks for it any more. Without Redis every request reads the database.
 */
@Component
class EventPageCache {

    private static final Logger log = LoggerFactory.getLogger(EventPageCache.class);

    private static final String VERSION_KEY = "skyburst:events:version";
    private static final Duration TIME_TO_LIVE = Duration.ofMinutes(1);

    private final StringRedisTemplate redis;
    private final JsonMapper json;

    EventPageCache(StringRedisTemplate redis, JsonMapper json) {
        this.redis = redis;
        this.json = json;
    }

    EventPage get(EventQuery query, Supplier<EventPage> loader) {
        String key;
        try {
            String version = redis.opsForValue().get(VERSION_KEY);
            key = "skyburst:events:" + version + ":" + query;
            String cached = redis.opsForValue().get(key);
            if (cached != null) {
                return json.readValue(cached, EventPage.class);
            }
        } catch (DataAccessException e) {
            log.warn("Reading events without cache: {}", e.getMessage());
            return loader.get();
        }

        EventPage page = loader.get();
        try {
            redis.opsForValue().set(key, json.writeValueAsString(page), TIME_TO_LIVE);
        } catch (DataAccessException e) {
            log.warn("Event page was not cached: {}", e.getMessage());
        }
        return page;
    }

    void invalidate() {
        redis.opsForValue().increment(VERSION_KEY);
    }
}
