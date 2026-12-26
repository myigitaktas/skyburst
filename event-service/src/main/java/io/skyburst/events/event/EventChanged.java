package io.skyburst.events.event;

import java.util.UUID;

/** Published inside the transaction that changed the event. Listeners act after it commits. */
public record EventChanged(UUID eventId) {
}
