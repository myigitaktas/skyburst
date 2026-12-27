package io.skyburst.ingest.source;

import io.micrometer.core.instrument.MeterRegistry;
import io.skyburst.contract.NormalizedNotice;
import io.skyburst.contract.Topics;
import io.skyburst.ingest.notice.NoticeNormalizer;
import io.skyburst.ingest.notice.RawNotice;
import io.skyburst.ingest.source.SourceProperties.Mode;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class UpstreamListener {

    private static final Logger log = LoggerFactory.getLogger(UpstreamListener.class);

    private static final long PUBLISH_TIMEOUT_SECONDS = 30;

    private static final int MAX_REJECTED_LENGTH = 200_000;

    private final NoticeNormalizer normalizer;
    private final KafkaTemplate<String, String> kafka;
    private final JsonMapper json;
    private final MeterRegistry metrics;
    private final Clock clock = Clock.systemUTC();
    private final boolean simulated;

    UpstreamListener(
            NoticeNormalizer normalizer,
            KafkaTemplate<String, String> kafka,
            JsonMapper json,
            MeterRegistry metrics,
            SourceProperties source) {
        this.normalizer = normalizer;
        this.kafka = kafka;
        this.json = json;
        this.metrics = metrics;
        this.simulated = source.mode() == Mode.REPLAY;
    }

    @KafkaListener(
            id = "upstream",
            idIsGroup = false,
            topics = "#{@sourceTopics}",
            containerFactory = "upstreamListenerFactory")
    void onMessage(ConsumerRecord<String, String> message) throws Exception {
        var raw = new RawNotice(
                message.topic(),
                message.value(),
                Instant.ofEpochMilli(message.timestamp()),
                clock.instant(),
                simulated);
        NormalizedNotice notice;
        try {
            notice = normalizer.normalize(raw);
        } catch (RuntimeException e) {
            // Whatever the cause, the same bytes will fail again. Keep them and move on.
            reject(message, e);
            return;
        }
        publish(new ProducerRecord<>(Topics.NOTICES, notice.eventKey(), json.writeValueAsString(notice)));
        count(message.topic(), "accepted");
    }

    private void reject(ConsumerRecord<String, String> message, RuntimeException cause) throws Exception {
        log.warn("Rejected {}-{}@{}: {}",
                message.topic(), message.partition(), message.offset(), cause.getMessage());
        String value = message.value();
        boolean tooLarge = value != null && value.length() > MAX_REJECTED_LENGTH;
        // The local broker would refuse a very large message, and the listener would try forever.
        var rejected = new ProducerRecord<>(
                Topics.REJECTED, message.key(), tooLarge ? value.substring(0, MAX_REJECTED_LENGTH) : value);
        addHeader(rejected, "source-topic", message.topic());
        addHeader(rejected, "source-partition", String.valueOf(message.partition()));
        addHeader(rejected, "source-offset", String.valueOf(message.offset()));
        addHeader(rejected, "reason", String.valueOf(cause.getMessage()));
        publish(rejected);
        count(message.topic(), "rejected");
    }

    /** Blocks until the broker confirms, so that a failed publish is retried instead of being committed. */
    private void publish(ProducerRecord<String, String> message) throws Exception {
        kafka.send(message).get(PUBLISH_TIMEOUT_SECONDS, TimeUnit.SECONDS);
    }

    private void count(String topic, String outcome) {
        metrics.counter("skyburst.ingest.notices", "topic", topic, "outcome", outcome).increment();
    }

    private static void addHeader(ProducerRecord<String, String> message, String name, String value) {
        message.headers().add(name, value.getBytes(StandardCharsets.UTF_8));
    }
}
