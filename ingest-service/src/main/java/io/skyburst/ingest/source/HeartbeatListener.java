package io.skyburst.ingest.source;

import io.skyburst.contract.Topics;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Passes on that GCN can be reached. Hours without a notice are normal, and only the heartbeat, which GCN sends every
 * second, tells a quiet sky from a broken connection.
 */
@Component
@ConditionalOnProperty(name = "skyburst.source.mode", havingValue = "gcn")
class HeartbeatListener {

    private static final Duration INTERVAL = Duration.ofMinutes(1);

    private final KafkaTemplate<String, String> kafka;
    private final Clock clock = Clock.systemUTC();
    private Instant lastPassedOn = Instant.EPOCH;

    HeartbeatListener(KafkaTemplate<String, String> kafka) {
        this.kafka = kafka;
    }

    @KafkaListener(
            id = "heartbeat",
            groupId = "${skyburst.source.group-id}-heartbeat",
            topics = "${skyburst.source.heartbeat-topic}",
            containerFactory = "heartbeatListenerFactory",
            properties = "auto.offset.reset=latest")
    void onHeartbeat(String heartbeat) {
        Instant now = clock.instant();
        if (Duration.between(lastPassedOn, now).compareTo(INTERVAL) >= 0) {
            lastPassedOn = now;
            kafka.send(Topics.CONTACT, now.toString());
        }
    }
}
