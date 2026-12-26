package io.skyburst.events.event;

import io.micrometer.core.instrument.MeterRegistry;
import io.skyburst.contract.NormalizedNotice;
import io.skyburst.contract.Topics;
import java.time.Duration;
import java.time.Instant;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class NoticeListener {

    private final NoticeRecorder recorder;
    private final JsonMapper json;
    private final MeterRegistry metrics;

    NoticeListener(NoticeRecorder recorder, JsonMapper json, MeterRegistry metrics) {
        this.recorder = recorder;
        this.json = json;
        this.metrics = metrics;
    }

    @KafkaListener(id = "notices", idIsGroup = false, topics = Topics.NOTICES)
    void onNotice(String message) {
        NormalizedNotice notice = json.readValue(message, NormalizedNotice.class);
        boolean stored = recorder.record(notice);
        String outcome = stored ? "stored" : "duplicate";
        metrics.counter("skyburst.notices", "mission", notice.mission(), "outcome", outcome).increment();
        if (stored) {
            Instant now = Instant.now();
            // From the observatory issuing the notice, and from this platform receiving it, to being visible.
            measure("skyburst.notice.delivery", notice, notice.alertTime(), now);
            measure("skyburst.notice.processing", notice, notice.receivedAt(), now);
        }
    }

    private void measure(String timer, NormalizedNotice notice, Instant from, Instant to) {
        metrics.timer(timer, "mission", notice.mission()).record(Duration.between(from, to));
    }
}
