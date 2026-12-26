package io.skyburst.ingest.notice;

import java.time.Instant;

/**
 * An upstream message as it arrived.
 *
 * @param publishedAt the Kafka timestamp, used when the notice does not say when it was issued
 */
public record RawNotice(
        String topic, String payload, Instant publishedAt, Instant receivedAt, boolean simulated) {
}
