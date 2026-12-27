package io.skyburst.events.source;

import io.skyburst.events.SkyburstProperties.SourceMode;
import java.time.Instant;

/** @param lastContact when GCN was last known to be reachable, null for simulated events or if unknown */
public record SourceStatus(SourceMode mode, Instant lastContact) {
}
