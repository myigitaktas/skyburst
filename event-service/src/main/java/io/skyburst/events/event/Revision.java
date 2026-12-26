package io.skyburst.events.event;

import io.skyburst.contract.NormalizedNotice;
import java.time.Instant;

/** One stored notice of an event. */
record Revision(long id, Instant storedAt, NormalizedNotice notice) {
}
