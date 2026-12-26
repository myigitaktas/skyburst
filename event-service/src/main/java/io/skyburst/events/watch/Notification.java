package io.skyburst.events.watch;

import io.skyburst.contract.AlertType;
import java.time.Instant;
import java.util.UUID;

record Notification(
        long id,
        UUID watchId,
        String watchName,
        UUID eventId,
        String mission,
        String eventName,
        AlertType alertType,
        Instant createdAt) {
}
