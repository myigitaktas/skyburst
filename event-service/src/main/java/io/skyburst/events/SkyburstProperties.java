package io.skyburst.events;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("skyburst")
public record SkyburstProperties(Notifications notifications, Related related) {

    /** @param cooldown minimum time between two notifications about updates of the same event */
    public record Notifications(Duration cooldown) {
    }

    /** @param window largest difference in trigger time for two events to be considered related */
    public record Related(Duration window) {
    }
}
