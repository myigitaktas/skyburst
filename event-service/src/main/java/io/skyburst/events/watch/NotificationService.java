package io.skyburst.events.watch;

import io.skyburst.events.SkyburstProperties;
import io.skyburst.events.event.EventRevised;
import io.skyburst.events.event.EventStatus;
import io.skyburst.events.event.SkyEvent;
import java.time.Duration;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

@Service
class NotificationService {

    private final WatchRepository watches;
    private final Duration cooldown;

    NotificationService(WatchRepository watches, SkyburstProperties properties) {
        this.watches = watches;
        this.cooldown = properties.notifications().cooldown();
    }

    /**
     * Notifies matching watches about a new revision. Runs in the transaction that stored
     * the revision, so a stored revision and its notifications cannot get separated.
     *
     * <p>A mission may refine an event several times a minute, so updates within the cooldown are left out. A
     * retraction always goes to everyone who was told about the event, and to nobody else.
     */
    @EventListener
    void notifyWatchers(EventRevised revised) {
        SkyEvent event = revised.event();
        if (event.test()) {
            return;
        }
        for (UUID watchId : recipients(event)) {
            watches.addNotification(watchId, event.id(), revised.revisionId());
        }
    }

    private Set<UUID> recipients(SkyEvent event) {
        if (event.status() == EventStatus.RETRACTED) {
            return watches.watchesNotifiedAbout(event.id());
        }
        Set<UUID> recentlyNotified = watches.watchesNotifiedAbout(event.id(), cooldown);
        return watches.findAll().stream()
                .filter(watch -> watch.matches(event))
                .map(Watch::id)
                .filter(id -> !recentlyNotified.contains(id))
                .collect(Collectors.toSet());
    }
}
