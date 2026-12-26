package io.skyburst.events.event;

/** Published while the transaction that stored the revision is open, so listeners can take part in it. */
public record EventRevised(SkyEvent event, long revisionId) {
}
