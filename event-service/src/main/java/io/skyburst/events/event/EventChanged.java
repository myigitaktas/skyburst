package io.skyburst.events.event;

import java.util.UUID;

/** Tells the outside world to look again. Listeners act after the transaction commits. */
public record EventChanged(UUID eventId) {
}
