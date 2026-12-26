package io.skyburst.events.watch;

import io.skyburst.contract.Messenger;
import io.skyburst.contract.Sky;
import io.skyburst.events.event.SkyEvent;
import java.util.UUID;

/**
 * What somebody wants to hear about. Null criteria accept everything. The position fields describe a circle on
 * the sky and are either all set or all null.
 */
record Watch(
        UUID id,
        String name,
        String mission,
        Messenger messenger,
        Double ra,
        Double dec,
        Double radius) {

    boolean matches(SkyEvent event) {
        return (mission == null || mission.equals(event.mission()))
                && (messenger == null || messenger == event.messenger())
                && (radius == null || mayBeInside(event));
    }

    /** True when the event's error region reaches into the circle. */
    private boolean mayBeInside(SkyEvent event) {
        if (!event.hasPosition()) {
            return false;
        }
        double eventRadius = event.errorRadius() == null ? 0 : event.errorRadius();
        return Sky.separation(ra, dec, event.ra(), event.dec()) <= radius + eventRadius;
    }
}
