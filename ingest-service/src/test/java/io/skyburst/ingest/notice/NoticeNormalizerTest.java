package io.skyburst.ingest.notice;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.within;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.Messenger;
import io.skyburst.contract.NormalizedNotice;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class NoticeNormalizerTest {

    private static final String MAXI = "gcn.notices.maxi.gsc.unknown";
    private static final Instant PUBLISHED = Instant.parse("2026-03-01T10:00:00Z");

    private final NoticeNormalizer normalizer = new NoticeNormalizer(JsonMapper.shared());

    @Test
    void readsACompleteNotice() {
        NormalizedNotice notice = read(MAXI, """
                {"mission": "MAXI", "instrument": "GSC", "messenger": "EM", "id": "991", "event_name": "GRB 260301A",
                 "alert_type": "update", "record_number": 2, "trigger_time": "2026-03-01T09:58:00Z",
                 "alert_datetime": "2026-03-01T09:59:30.5Z", "ra": 120.5, "dec": -12.25, "ra_dec_error": 0.4,
                 "containment_probability": 0.68, "far": 1e-7}
                """);

        assertThat(notice.eventKey()).isEqualTo("MAXI:991");
        assertThat(notice.eventName()).isEqualTo("GRB 260301A");
        assertThat(notice.alertType()).isEqualTo(AlertType.UPDATE);
        assertThat(notice.recordNumber()).isEqualTo(2);
        assertThat(notice.triggerTime()).isEqualTo("2026-03-01T09:58:00Z");
        assertThat(notice.alertTime()).isEqualTo("2026-03-01T09:59:30.5Z");
        assertThat(notice.ra()).isEqualTo(120.5);
        assertThat(notice.dec()).isEqualTo(-12.25);
        assertThat(notice.errorRadius()).isEqualTo(0.4);
        assertThat(notice.containment()).isEqualTo(0.68);
        assertThat(notice.falseAlarmRate()).isEqualTo(1e-7);
        assertThat(notice.test()).isFalse();
    }

    @Test
    void fillsGapsLeftByTheMission() {
        NormalizedNotice notice = read("gcn.notices.chime.frb", """
                {"id": 4273, "ra": 10, "dec": 20}
                """);

        assertThat(notice.mission()).isEqualTo("CHIME");
        assertThat(notice.externalId()).isEqualTo("4273");
        assertThat(notice.messenger()).isEqualTo(Messenger.ELECTROMAGNETIC);
        assertThat(notice.alertType()).isEqualTo(AlertType.INITIAL);
        assertThat(notice.alertTime()).isEqualTo(PUBLISHED);
        assertThat(notice.triggerTime()).isEqualTo(PUBLISHED);
        assertThat(notice.errorRadius()).isNull();
        assertThat(notice.containment()).isEqualTo(0.9);
    }

    @ParameterizedTest
    @CsvSource({
        "'\"A1\"', A1",
        "'[\"A1\", \"B2\"]', A1",
        "17, 17",
    })
    void acceptsEveryIdentifierNotation(String id, String expected) {
        assertThat(read(MAXI, "{\"id\": " + id + "}").externalId()).isEqualTo(expected);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "2026-03-01T09:58:00Z", "2026-03-01T09:58:00", "2026-03-01 09:58:00+00:00", "2026-03-01T10:58:00+01:00"
    })
    void readsEveryTimeNotationAsUtc(String time) {
        NormalizedNotice notice = read(MAXI, "{\"id\": \"1\", \"trigger_time\": \"" + time + "\"}");

        assertThat(notice.triggerTime()).isEqualTo("2026-03-01T09:58:00Z");
    }

    @Test
    void enclosesAnEllipseInACircle() {
        NormalizedNotice notice = read(MAXI, """
                {"id": "1", "ra": 10, "dec": 20, "ra_dec_error": [0.2, 0.3, 153]}
                """);

        assertThat(notice.errorRadius()).isEqualTo(0.3);
    }

    @Test
    void enclosesARectangleInACircle() {
        NormalizedNotice notice = read(MAXI, """
                {"id": "1", "ra": 0, "dec": 0,
                 "rectangular_error_corners": [[359, 0], [0, 0.5], [1, 0], [0, -0.5]]}
                """);

        assertThat(notice.errorRadius()).isCloseTo(1.0, within(1e-9));
    }

    @ParameterizedTest
    @CsvSource({"test, true", "injection, true", "commanded, true", "current, false", "archival, false"})
    void separatesTestsFromObservations(String tense, boolean test) {
        assertThat(read(MAXI, "{\"id\": \"1\", \"alert_tense\": \"" + tense + "\"}").test()).isEqualTo(test);
    }

    @Test
    void retractionHasNoPosition() {
        NormalizedNotice notice = read(MAXI, "{\"id\": \"1\", \"alert_type\": \"retraction\"}");

        assertThat(notice.alertType()).isEqualTo(AlertType.RETRACTION);
        assertThat(notice.ra()).isNull();
        assertThat(notice.containment()).isNull();
    }

    @Test
    void dropsEmbeddedProbabilityMaps() {
        NormalizedNotice notice = read("gcn.notices.swift.bat.guano", """
                {"id": ["1"], "healpix_file": "AAAA", "rate_snr": 7.5}
                """);

        assertThat(notice.rawPayload()).contains("rate_snr").doesNotContain("healpix_file");
    }

    @Test
    void readsGravitationalWaveAlerts() {
        NormalizedNotice notice = read("igwn.gwalert", """
                {"alert_type": "INITIAL", "time_created": "2026-03-01T09:59:00Z", "superevent_id": "S260301a",
                 "event": {"time": "2026-03-01T09:58:00.1Z", "far": 1e-10, "instruments": ["H1", "K1"],
                           "classification": {"BNS": 0.9, "BBH": 0.1}, "skymap": "AAAA"}}
                """);

        assertThat(notice.messenger()).isEqualTo(Messenger.GRAVITATIONAL_WAVE);
        assertThat(notice.alertType()).isEqualTo(AlertType.UPDATE);
        assertThat(notice.instrument()).isEqualTo("H1, K1");
        assertThat(notice.classification()).isEqualTo("BNS");
        assertThat(notice.triggerTime()).isEqualTo("2026-03-01T09:58:00.1Z");
        assertThat(notice.test()).isFalse();
        assertThat(notice.rawPayload()).doesNotContain("skymap");
    }

    @Test
    void acceptsRightAscensionBelowZero() {
        assertThat(read("gcn.notices.superk.sn_alert", "{\"id\": \"1\", \"ra\": -90.5, \"dec\": 40}").ra()).isEqualTo(269.5);
    }

    @ParameterizedTest
    @CsvSource({
        "2026-03-01T09:58:00.730103000Z, true",
        "2026-03-01T09:58:00.731250000Z, false",
    })
    void recognisesDrillsThatAreNotLabelled(String secondDetector, boolean drill) {
        NormalizedNotice notice = read("gcn.notices.snews2.coincidence", """
                {"id": "1", "alert_tense": "current", "event_times_utc": ["2026-03-01T09:58:00.730103000Z", "%s"]}
                """.formatted(secondDetector));

        assertThat(notice.test()).isEqualTo(drill);
    }

    @Test
    void readsGravitationalWaveRetractionsAndMockEvents() {
        NormalizedNotice notice = read("igwn.gwalert", """
                {"alert_type": "RETRACTION", "time_created": "2026-03-01T09:59:00Z", "superevent_id": "MS260301a",
                 "event": null}
                """);

        assertThat(notice.alertType()).isEqualTo(AlertType.RETRACTION);
        assertThat(notice.test()).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "not json",
        "[]",
        "{}",
        "{\"id\": \"1\", \"ra\": 10, \"dec\": 95}",
        "{\"id\": \"1\", \"trigger_time\": \"yesterday\"}",
        "{\"id\": \"1\", \"alert_type\": \"maybe\"}"
    })
    void rejectsWhatItCannotUnderstand(String payload) {
        assertThatExceptionOfType(UnreadableNoticeException.class).isThrownBy(() -> read(MAXI, payload));
    }

    private NormalizedNotice read(String topic, String payload) {
        return normalizer.normalize(new RawNotice(topic, payload, PUBLISHED, PUBLISHED.plusSeconds(1), false));
    }
}
