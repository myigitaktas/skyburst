package io.skyburst.events.event;

import static io.skyburst.events.Notices.notice;
import static org.assertj.core.api.Assertions.assertThat;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.NormalizedNotice;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class EventProjectionTest {

    private static final UUID ID = UUID.randomUUID();

    private final NormalizedNotice initial = notice("1").issuedAfter(10).at(100, 10, 5).build();
    private final NormalizedNotice refined =
            notice("1").issuedAfter(20).type(AlertType.UPDATE).name("GRB 260301A").at(102, 11, 1).build();
    private final NormalizedNotice retraction =
            notice("1").issuedAfter(30).type(AlertType.RETRACTION).build();

    @Test
    void usesTheLatestPosition() {
        SkyEvent event = EventProjection.project(ID, List.of(initial, refined));

        assertThat(event.ra()).isEqualTo(102);
        assertThat(event.errorRadius()).isEqualTo(1);
        assertThat(event.revisionCount()).isEqualTo(2);
    }

    @Test
    void arrivalOrderDoesNotMatter() {
        assertThat(EventProjection.project(ID, List.of(retraction, refined, initial)))
                .isEqualTo(EventProjection.project(ID, List.of(initial, refined, retraction)));
    }

    @Test
    void retractionKeepsWhatWasKnown() {
        SkyEvent event = EventProjection.project(ID, List.of(initial, refined, retraction));

        assertThat(event.status()).isEqualTo(EventStatus.RETRACTED);
        assertThat(event.name()).isEqualTo("GRB 260301A");
        assertThat(event.ra()).isEqualTo(102);
    }

    @Test
    void missionNumberingWinsOverIssueTime() {
        NormalizedNotice update = notice("1").record(2).issuedAfter(50).type(AlertType.UPDATE).build();
        NormalizedNotice withdrawn = notice("1").record(3).issuedAfter(40).type(AlertType.RETRACTION).build();

        assertThat(EventProjection.project(ID, List.of(update, withdrawn)).status())
                .isEqualTo(EventStatus.RETRACTED);
    }

    @Test
    void doesNotCombineAPositionWithTheErrorRadiusOfAnother() {
        NormalizedNotice withoutRadius = new NormalizedNotice(
                "MAXI", null, "1", null, initial.messenger(), AlertType.UPDATE, false, false, null,
                initial.triggerTime(), initial.alertTime().plusSeconds(60), initial.receivedAt(),
                200.0, -5.0, null, 0.9, null, null, "topic", "hash", "{}");

        SkyEvent event = EventProjection.project(ID, List.of(initial, withoutRadius));

        assertThat(event.ra()).isEqualTo(200);
        assertThat(event.errorRadius()).isNull();
    }
}
