package io.skyburst.events.event;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.UUID;

/**
 * Position in the event list. Unlike a page number it stays correct while new events are added at the top.
 */
record Cursor(Instant triggerTime, UUID id) {

    static Cursor parse(String text) {
        String[] parts = text.split("_", 2);
        try {
            return new Cursor(Instant.parse(parts[0]), UUID.fromString(parts[1]));
        } catch (DateTimeParseException | IllegalArgumentException | ArrayIndexOutOfBoundsException e) {
            throw new IllegalArgumentException("Invalid cursor", e);
        }
    }

    static Cursor after(SkyEvent event) {
        return new Cursor(event.triggerTime(), event.id());
    }

    @Override
    public String toString() {
        return triggerTime + "_" + id;
    }
}
