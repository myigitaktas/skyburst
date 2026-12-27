package io.skyburst.events;

import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("skyburst")
public record SkyburstProperties(
        @NotNull @DefaultValue("REPLAY") SourceMode sourceMode, Notifications notifications, Related related) {

    /** What ingest-service listens to. Events of the other kind stay stored, but nobody gets to see them. */
    public enum SourceMode {
        REPLAY,
        GCN
    }

    /** Whether visitors see invented events. Real and invented ones are never shown together. */
    public boolean showsSimulatedEvents() {
        return sourceMode == SourceMode.REPLAY;
    }

    /** @param cooldown minimum time between two notifications about updates of the same event */
    public record Notifications(Duration cooldown) {
    }

    /** @param window largest difference in trigger time for two events to be considered related */
    public record Related(Duration window) {
    }
}
