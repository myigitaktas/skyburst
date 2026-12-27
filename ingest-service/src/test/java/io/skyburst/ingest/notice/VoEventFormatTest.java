package io.skyburst.ingest.notice;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.NormalizedNotice;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** The notices are shortened versions of real ones and of the examples that GCN publishes. */
class VoEventFormatTest {

    private static final String FERMI = "gcn.classic.voevent.FERMI_GBM_FLT_POS";
    private static final String SVOM = "gcn.notices.svom.voevent.eclairs";

    private static final String FERMI_POSITION = """
            <?xml version="1.0" encoding="UTF-8"?>
            <voe:VOEvent role="observation" version="2.0" xmlns:voe="http://www.ivoa.net/xml/VOEvent/v2.0">
              <Who><Date>2011-09-04T03:54:51</Date></Who>
              <What>
                <Param name="TrigID" value="336801278" ucd="meta.id" />
                <Param name="Most_Likely_Index" value="4" unit="dn" />
                <Group name="Trigger_ID"><Param name="Test_Submission" value="false" /></Group>
                <Param name="Coords_String" value="source_object" />
              </What>
              <WhereWhen><ObsDataLocation xmlns="http://www.ivoa.net/xml/STC/stc-v1.30.xsd">
                <ISOTime>2011-09-04T03:54:36.02</ISOTime>
                <C1 pos_unit="deg">193.0000</C1><C2 pos_unit="deg">-31.7500</C2>
                <Error2Radius>17.4333</Error2Radius>
              </ObsDataLocation></WhereWhen>
              <Citations><EventIVORN cite="followup">ivo://nasa.gsfc.gcn/Fermi#GBM_Alert</EventIVORN></Citations>
            </voe:VOEvent>
            """;

    private static final String SVOM_TRIGGER = """
            <voe:VOEvent role="observation" version="2.0" xmlns:voe="http://www.ivoa.net/xml/VOEvent/v2.0">
              <Who><Date>2025-02-07T07:14:22</Date></Who>
              <What>
                <Param name="Instrument" value="GRM" ucd="instr"/>
                <Group name="Svom_Identifiers"><Param name="Burst_Id" value="sb25020701" ucd="meta.id"/></Group>
              </What>
              <WhereWhen><ISOTime>2025-02-07T07:14:06</ISOTime></WhereWhen>
            </voe:VOEvent>
            """;

    private final JsonMapper json = JsonMapper.shared();
    private final NoticeNormalizer normalizer = new NoticeNormalizer(json);

    @Test
    void readsAPositionFromFermi() {
        NormalizedNotice notice = read(FERMI, FERMI_POSITION);

        assertThat(notice.eventKey()).isEqualTo("Fermi:336801278");
        assertThat(notice.eventName()).isEqualTo("bn110904163");
        assertThat(notice.instrument()).isEqualTo("GBM");
        assertThat(notice.classification()).isEqualTo("Gamma-ray burst");
        assertThat(notice.alertType()).isEqualTo(AlertType.UPDATE);
        assertThat(notice.triggerTime()).isEqualTo("2011-09-04T03:54:36.020Z");
        assertThat(notice.alertTime()).isEqualTo("2011-09-04T03:54:51Z");
        assertThat(notice.ra()).isEqualTo(193);
        assertThat(notice.dec()).isEqualTo(-31.75);
        assertThat(notice.errorRadius()).isEqualTo(17.4333);
        assertThat(notice.containment()).isEqualTo(0.68);
        assertThat(notice.test()).isFalse();
        assertThat(json.readTree(notice.rawPayload()).path("voevent").asString()).isEqualTo(FERMI_POSITION);
    }

    @Test
    void readsATriggerWithoutPositionFromSvom() {
        NormalizedNotice notice = read(SVOM, SVOM_TRIGGER);

        assertThat(notice.eventKey()).isEqualTo("SVOM:sb25020701");
        assertThat(notice.instrument()).isEqualTo("GRM");
        assertThat(notice.alertType()).isEqualTo(AlertType.INITIAL);
        assertThat(notice.ra()).isNull();
        assertThat(notice.containment()).isNull();
    }

    @Test
    void recognisesTestsAndRetractions() {
        assertThat(read(SVOM, SVOM_TRIGGER.replace("\"observation\"", "\"test\"")).test()).isTrue();
        assertThat(read(FERMI, FERMI_POSITION.replace("\"followup\"", "\"retraction\"")).alertType())
                .isEqualTo(AlertType.RETRACTION);
    }

    @Test
    void ignoresPlaceholderCoordinates() {
        String notice = FERMI_POSITION.replace("source_object", "unavailable/inappropriate");

        assertThat(read(FERMI, notice).ra()).isNull();
    }

    @Test
    void rejectsWhatItCannotRead() {
        assertUnreadable("not xml");
        assertUnreadable(FERMI_POSITION.replace("193.0000", "393.0000"));
        assertUnreadable(FERMI_POSITION.replace("TrigID", "Other"));
        assertUnreadable("<!DOCTYPE a [<!ENTITY b SYSTEM \"file:///etc/passwd\">]><a>&b;</a>");
    }

    private void assertUnreadable(String payload) {
        assertThatExceptionOfType(UnreadableNoticeException.class).isThrownBy(() -> read(FERMI, payload));
    }

    private NormalizedNotice read(String topic, String payload) {
        Instant received = Instant.parse("2026-03-01T10:00:00Z");
        return normalizer.normalize(new RawNotice(topic, payload, received, received, false));
    }
}
