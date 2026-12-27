package io.skyburst.events.watch;

import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
class WatchService {

    private static final int MAX_WATCHES_PER_OWNER = 20;

    /** Anyone can invent new owners, so this keeps a stranger from filling the database and slowing every notice down. */
    private static final int MAX_WATCHES = 5_000;

    private static final int NOTIFICATION_LIMIT = 50;

    private final WatchRepository watches;

    WatchService(WatchRepository watches) {
        this.watches = watches;
    }

    List<Watch> findByOwner(UUID owner) {
        return watches.findByOwner(owner);
    }

    /** @throws TooManyWatchesException when the owner or the whole site has reached its limit */
    Watch add(UUID owner, WatchRequest request) {
        if (watches.findByOwner(owner).size() >= MAX_WATCHES_PER_OWNER) {
            throw new TooManyWatchesException("At most " + MAX_WATCHES_PER_OWNER + " watches are allowed");
        }
        if (watches.count() >= MAX_WATCHES) {
            throw new TooManyWatchesException("This site cannot take more watches at the moment");
        }
        var watch = new Watch(
                UUID.randomUUID(),
                request.name().strip(),
                request.mission(),
                request.messenger(),
                request.ra(),
                request.dec(),
                request.radius());
        watches.add(owner, watch);
        return watch;
    }

    /** Returns false if the owner has no such watch. */
    boolean remove(UUID owner, UUID watchId) {
        return watches.remove(owner, watchId);
    }

    List<Notification> findNotifications(UUID owner) {
        return watches.findNotifications(owner, NOTIFICATION_LIMIT);
    }
}
