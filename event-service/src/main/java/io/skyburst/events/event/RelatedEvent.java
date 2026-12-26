package io.skyburst.events.event;

/**
 * An event of another mission that may have the same origin.
 *
 * @param positionsAgree true when the error regions overlap, null when one of the events has no position
 * @param separation     distance between the positions in degrees, null when one has no position
 */
record RelatedEvent(SkyEvent event, Boolean positionsAgree, Double separation) {
}
