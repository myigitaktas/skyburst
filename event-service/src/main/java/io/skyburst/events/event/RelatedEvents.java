package io.skyburst.events.event;

import io.skyburst.contract.Sky;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/**
 * Finds events of different observatories that may be the same thing seen twice.
 *
 * <p>This only checks that time and position are compatible. It says nothing about how likely a chance
 * coincidence is, which needs the full probability maps and the rate of each detector.
 */
final class RelatedEvents {

    private RelatedEvents() {
    }

    /** Keeps the candidates that are not ruled out by position, best match first. */
    static List<RelatedEvent> among(SkyEvent event, List<SkyEvent> closeInTime) {
        return closeInTime.stream()
                .map(candidate -> compare(event, candidate))
                .filter(Objects::nonNull)
                .sorted(Comparator.comparing(RelatedEvent::separation, Comparator.nullsLast(Double::compare)))
                .toList();
    }

    private static RelatedEvent compare(SkyEvent event, SkyEvent candidate) {
        if (!event.hasPosition() || !candidate.hasPosition()) {
            return new RelatedEvent(candidate, null, null);
        }
        double separation = Sky.separation(event.ra(), event.dec(), candidate.ra(), candidate.dec());
        boolean overlap = separation <= radius(event) + radius(candidate);
        return overlap ? new RelatedEvent(candidate, true, separation) : null;
    }

    private static double radius(SkyEvent event) {
        return event.errorRadius() == null ? 0 : event.errorRadius();
    }
}
