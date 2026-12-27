package io.skyburst.events.source;

import io.skyburst.contract.Topics;
import io.skyburst.events.SkyburstProperties;
import io.skyburst.events.SkyburstProperties.SourceMode;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

/** Knows where events come from and when that source was last heard of. Redis shares it between instances. */
@Service
class SourceService {

    private static final Logger log = LoggerFactory.getLogger(SourceService.class);

    private static final String KEY = "skyburst:source:last-contact";

    private final StringRedisTemplate redis;
    private final SourceMode mode;

    SourceService(StringRedisTemplate redis, SkyburstProperties properties) {
        this.redis = redis;
        this.mode = properties.sourceMode();
    }

    @KafkaListener(id = "contact", idIsGroup = false, topics = Topics.CONTACT, concurrency = "1")
    void onContact(String time) {
        try {
            redis.opsForValue().set(KEY, Instant.parse(time).toString());
        } catch (DataAccessException e) {
            log.warn("Contact with the source was not noted: {}", e.getMessage()); // the next one comes in a minute
        }
    }

    SourceStatus status() {
        return new SourceStatus(mode, mode == SourceMode.GCN ? lastContact() : null);
    }

    private Instant lastContact() {
        try {
            String time = redis.opsForValue().get(KEY);
            return time == null ? null : Instant.parse(time);
        } catch (DataAccessException e) {
            log.warn("Last contact with the source is unknown: {}", e.getMessage());
            return null;
        }
    }
}
