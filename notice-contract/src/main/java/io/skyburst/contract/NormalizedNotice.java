package io.skyburst.contract;

import java.time.Instant;

/**
 * One observatory notice in a mission-independent form.
 *
 * <p>Angles are ICRS degrees. Position fields are null when the notice carries no localization.
 *
 * @param externalId     the event identifier assigned by the mission
 * @param recordNumber   the mission's own sequence number for this event, when it sends one
 * @param test           true for test, injection and commanded notices
 * @param simulated      true when the notice came from the built-in replay instead of NASA GCN
 * @param falseAlarmRate expected rate of equally significant noise events, in Hz
 * @param classification the most probable source type, when the mission estimates one
 * @param payloadHash    SHA-256 of the raw payload, used to recognise redelivered messages
 */
public record NormalizedNotice(
        String mission,
        String instrument,
        String externalId,
        String eventName,
        Messenger messenger,
        AlertType alertType,
        boolean test,
        boolean simulated,
        Integer recordNumber,
        Instant triggerTime,
        Instant alertTime,
        Instant receivedAt,
        Double ra,
        Double dec,
        Double errorRadius,
        Double containment,
        Double falseAlarmRate,
        String classification,
        String sourceTopic,
        String payloadHash,
        String rawPayload) {

    /** Identifies the event across all of its notices. Also the Kafka record key. */
    public String eventKey() {
        return mission + ":" + externalId;
    }
}
