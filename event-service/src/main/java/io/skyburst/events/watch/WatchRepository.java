package io.skyburst.events.watch;

import static io.skyburst.events.SqlTime.fromSql;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.Messenger;
import io.skyburst.events.SkyburstProperties;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class WatchRepository {

    private final JdbcClient jdbc;
    private final boolean simulated;

    WatchRepository(JdbcClient jdbc, SkyburstProperties properties) {
        this.jdbc = jdbc;
        this.simulated = properties.showsSimulatedEvents();
    }

    List<Watch> findAll() {
        return jdbc.sql("SELECT * FROM watch").query(WatchRepository::toWatch).list();
    }

    long count() {
        return jdbc.sql("SELECT count(*) FROM watch").query(Long.class).single();
    }

    List<Watch> findByOwner(UUID owner) {
        return jdbc.sql("SELECT * FROM watch WHERE owner = :owner ORDER BY created_at, id")
                .param("owner", owner)
                .query(WatchRepository::toWatch)
                .list();
    }

    void add(UUID owner, Watch watch) {
        jdbc.sql("""
                INSERT INTO watch (id, owner, name, mission, messenger, ra, dec, radius)
                VALUES (:id, :owner, :name, :mission, :messenger, :ra, :dec, :radius)
                """)
                .param("id", watch.id())
                .param("owner", owner)
                .param("name", watch.name())
                .param("mission", watch.mission())
                .param("messenger", watch.messenger() == null ? null : watch.messenger().name())
                .param("ra", watch.ra())
                .param("dec", watch.dec())
                .param("radius", watch.radius())
                .update();
    }

    boolean remove(UUID owner, UUID id) {
        return jdbc.sql("DELETE FROM watch WHERE id = :id AND owner = :owner")
                .param("id", id)
                .param("owner", owner)
                .update() > 0;
    }

    Set<UUID> watchesNotifiedAbout(UUID eventId) {
        return jdbc.sql("SELECT DISTINCT watch_id FROM notification WHERE event_id = :eventId")
                .param("eventId", eventId)
                .query(UUID.class)
                .set();
    }

    Set<UUID> watchesNotifiedAbout(UUID eventId, Duration within) {
        return jdbc.sql("""
                SELECT DISTINCT watch_id FROM notification
                WHERE event_id = :eventId AND created_at > now() - make_interval(secs => :seconds)
                """)
                .param("eventId", eventId)
                .param("seconds", within.toSeconds())
                .query(UUID.class)
                .set();
    }

    /** Skips watches that were deleted in the meantime. */
    void addNotification(UUID watchId, UUID eventId, long revisionId) {
        jdbc.sql("""
                INSERT INTO notification (watch_id, event_id, revision_id)
                SELECT id, :eventId, :revisionId FROM watch WHERE id = :watchId FOR KEY SHARE
                """)
                .param("watchId", watchId)
                .param("eventId", eventId)
                .param("revisionId", revisionId)
                .update();
    }

    List<Notification> findNotifications(UUID owner, int limit) {
        return jdbc.sql("""
                SELECT n.id, n.watch_id, w.name AS watch_name, n.event_id, e.mission,
                       coalesce(e.name, e.external_id) AS event_name,
                       r.notice ->> 'alertType' AS alert_type, n.created_at
                FROM notification n
                JOIN watch w ON w.id = n.watch_id
                JOIN sky_event e ON e.id = n.event_id
                JOIN event_revision r ON r.id = n.revision_id
                WHERE w.owner = :owner AND e.simulated = :simulated
                ORDER BY n.id DESC
                LIMIT :limit
                """)
                .param("owner", owner)
                .param("simulated", simulated)
                .param("limit", limit)
                .query((row, n) -> new Notification(
                        row.getLong("id"),
                        row.getObject("watch_id", UUID.class),
                        row.getString("watch_name"),
                        row.getObject("event_id", UUID.class),
                        row.getString("mission"),
                        row.getString("event_name"),
                        AlertType.valueOf(row.getString("alert_type")),
                        fromSql(row, "created_at")))
                .list();
    }

    private static Watch toWatch(ResultSet row, int rowNumber) throws SQLException {
        String messenger = row.getString("messenger");
        return new Watch(
                row.getObject("id", UUID.class),
                row.getString("name"),
                row.getString("mission"),
                messenger == null ? null : Messenger.valueOf(messenger),
                row.getObject("ra", Double.class),
                row.getObject("dec", Double.class),
                row.getObject("radius", Double.class));
    }
}
