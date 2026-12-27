package io.skyburst.events.event;

import static io.skyburst.events.SqlTime.fromSql;
import static io.skyburst.events.SqlTime.toSql;

import io.skyburst.contract.Messenger;
import io.skyburst.contract.NormalizedNotice;
import io.skyburst.events.SkyburstProperties;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.OptionalLong;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

@Repository
class EventRepository {

    private final JdbcClient jdbc;
    private final JsonMapper json;
    private final boolean simulated;

    EventRepository(JdbcClient jdbc, JsonMapper json, SkyburstProperties properties) {
        this.jdbc = jdbc;
        this.json = json;
        this.simulated = properties.showsSimulatedEvents();
    }

    /**
     * Returns the id of the notice's event, creating the event if this is its first notice. The row stays
     * locked until the transaction ends, so notices of one event are applied one at a time.
     */
    UUID lockEvent(NormalizedNotice notice) {
        jdbc.sql("""
                INSERT INTO sky_event (id, event_key, mission, external_id, messenger, status, test, simulated,
                                       trigger_time, last_alert_time, revision_count)
                VALUES (:id, :key, :mission, :externalId, :messenger, :status, :test, :simulated,
                        :triggerTime, :alertTime, 0)
                ON CONFLICT (event_key) DO NOTHING
                """)
                .param("id", UUID.randomUUID())
                .param("key", notice.eventKey())
                .param("mission", notice.mission())
                .param("externalId", notice.externalId())
                .param("messenger", notice.messenger().name())
                .param("status", EventStatus.ACTIVE.name())
                .param("test", notice.test())
                .param("simulated", notice.simulated())
                .param("triggerTime", toSql(notice.triggerTime()))
                .param("alertTime", toSql(notice.alertTime()))
                .update();
        return jdbc.sql("SELECT id FROM sky_event WHERE event_key = :key FOR UPDATE")
                .param("key", notice.eventKey())
                .query(UUID.class)
                .single();
    }

    /** Returns the id of the new revision, or empty if this notice is already stored. */
    OptionalLong addRevision(UUID eventId, NormalizedNotice notice) {
        ObjectNode withoutRaw = json.<ObjectNode>valueToTree(notice).without("rawPayload");
        return jdbc.sql("""
                INSERT INTO event_revision (event_id, payload_hash, notice, raw_payload)
                VALUES (:eventId, :hash, :notice::jsonb, :raw::json)
                ON CONFLICT (event_id, payload_hash) DO NOTHING
                RETURNING id
                """)
                .param("eventId", eventId)
                .param("hash", notice.payloadHash())
                .param("notice", withoutRaw.toString())
                .param("raw", notice.rawPayload())
                .query(Long.class)
                .optional()
                .map(OptionalLong::of)
                .orElseGet(OptionalLong::empty);
    }

    /** Returns the notices of an event in order of arrival, without their raw payloads. */
    List<Revision> findRevisions(UUID eventId) {
        return jdbc.sql("SELECT id, stored_at, notice FROM event_revision WHERE event_id = :id ORDER BY id")
                .param("id", eventId)
                .query((row, n) -> new Revision(
                        row.getLong("id"),
                        fromSql(row, "stored_at"),
                        json.readValue(row.getString("notice"), NormalizedNotice.class)))
                .list();
    }

    Optional<String> findRawPayload(UUID eventId, long revisionId) {
        return jdbc.sql("SELECT raw_payload FROM event_revision WHERE event_id = :eventId AND id = :id")
                .param("eventId", eventId)
                .param("id", revisionId)
                .query(String.class)
                .optional();
    }

    void update(SkyEvent event) {
        jdbc.sql("""
                UPDATE sky_event
                SET name = :name, instrument = :instrument, messenger = :messenger, status = :status,
                    test = :test, simulated = :simulated, classification = :classification,
                    trigger_time = :triggerTime, last_alert_time = :lastAlertTime, ra = :ra, dec = :dec,
                    error_radius = :errorRadius, containment = :containment,
                    false_alarm_rate = :falseAlarmRate, revision_count = :revisionCount
                WHERE id = :id
                """)
                .param("id", event.id())
                .param("name", event.name())
                .param("instrument", event.instrument())
                .param("messenger", event.messenger().name())
                .param("status", event.status().name())
                .param("test", event.test())
                .param("simulated", event.simulated())
                .param("classification", event.classification())
                .param("triggerTime", toSql(event.triggerTime()))
                .param("lastAlertTime", toSql(event.lastAlertTime()))
                .param("ra", event.ra())
                .param("dec", event.dec())
                .param("errorRadius", event.errorRadius())
                .param("containment", event.containment())
                .param("falseAlarmRate", event.falseAlarmRate())
                .param("revisionCount", event.revisionCount())
                .update();
    }

    Optional<SkyEvent> find(UUID id) {
        return jdbc.sql("SELECT * FROM sky_event WHERE id = :id")
                .param("id", id)
                .query(EventRepository::toEvent)
                .optional();
    }

    List<SkyEvent> findNewest(EventQuery query) {
        var sql = new StringBuilder("""
                SELECT * FROM sky_event WHERE simulated = :simulated AND (:includeTests OR NOT test)""");
        if (query.messenger() != null) {
            sql.append(" AND messenger = :messenger");
        }
        if (query.mission() != null) {
            sql.append(" AND mission = :mission");
        }
        if (query.after() != null) {
            sql.append(" AND (trigger_time, id) < (:afterTime, :afterId)");
        }
        sql.append(" ORDER BY trigger_time DESC, id DESC LIMIT :limit");

        var statement = jdbc.sql(sql.toString())
                .param("simulated", simulated)
                .param("includeTests", query.includeTests())
                .param("limit", query.limit());
        if (query.messenger() != null) {
            statement = statement.param("messenger", query.messenger().name());
        }
        if (query.mission() != null) {
            statement = statement.param("mission", query.mission());
        }
        if (query.after() != null) {
            statement = statement
                    .param("afterTime", toSql(query.after().triggerTime()))
                    .param("afterId", query.after().id());
        }
        return statement.query(EventRepository::toEvent).list();
    }

    /** Events of other missions that happened within the window, so that a shared origin is possible. */
    List<SkyEvent> findCloseInTime(SkyEvent event, Duration window) {
        return jdbc.sql("""
                SELECT * FROM sky_event
                WHERE trigger_time BETWEEN :from AND :to
                  AND mission <> :mission AND status = 'ACTIVE'
                  AND test = :test AND simulated = :simulated
                ORDER BY trigger_time, id
                LIMIT 50
                """)
                .param("from", toSql(event.triggerTime().minus(window)))
                .param("to", toSql(event.triggerTime().plus(window)))
                .param("mission", event.mission())
                .param("test", event.test())
                .param("simulated", event.simulated())
                .query(EventRepository::toEvent)
                .list();
    }

    private static SkyEvent toEvent(ResultSet row, int rowNumber) throws SQLException {
        return new SkyEvent(
                row.getObject("id", UUID.class),
                row.getString("mission"),
                row.getString("external_id"),
                row.getString("name"),
                row.getString("instrument"),
                Messenger.valueOf(row.getString("messenger")),
                EventStatus.valueOf(row.getString("status")),
                row.getBoolean("test"),
                row.getBoolean("simulated"),
                row.getString("classification"),
                fromSql(row, "trigger_time"),
                fromSql(row, "last_alert_time"),
                row.getObject("ra", Double.class),
                row.getObject("dec", Double.class),
                row.getObject("error_radius", Double.class),
                row.getObject("containment", Double.class),
                row.getObject("false_alarm_rate", Double.class),
                row.getInt("revision_count"));
    }
}
