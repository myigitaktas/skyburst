package io.skyburst.events.event;

import io.skyburst.contract.Messenger;
import java.time.Instant;
import java.util.UUID;

/** What is currently known about an event. Position fields are null until a notice localizes it. */
public record SkyEvent(
        UUID id,
        String mission,
        String externalId,
        String name,
        String instrument,
        Messenger messenger,
        EventStatus status,
        boolean test,
        boolean simulated,
        String classification,
        Instant triggerTime,
        Instant lastAlertTime,
        Double ra,
        Double dec,
        Double errorRadius,
        Double containment,
        Double falseAlarmRate,
        int revisionCount) {

    public boolean hasPosition() {
        return ra != null && dec != null;
    }
}
