package io.skyburst.events;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.Messenger;
import io.skyburst.contract.NormalizedNotice;
import java.time.Instant;

/** Builds notices for tests, starting from a plain unlocalized one. */
public final class Notices {

    public static final Instant TRIGGER = Instant.parse("2026-03-01T10:00:00Z");

    private String mission = "MAXI";
    private final String externalId;
    private String name;
    private AlertType type = AlertType.INITIAL;
    private boolean test;
    private boolean simulated;
    private Integer recordNumber;
    private Instant triggerTime = TRIGGER;
    private int secondsAfterTrigger = 10;
    private Double ra;
    private Double dec;
    private Double errorRadius;

    private Notices(String externalId) {
        this.externalId = externalId;
    }

    public static Notices notice(String externalId) {
        return new Notices(externalId);
    }

    public Notices mission(String value) {
        mission = value;
        return this;
    }

    public Notices name(String value) {
        name = value;
        return this;
    }

    public Notices type(AlertType value) {
        type = value;
        return this;
    }

    public Notices test() {
        test = true;
        return this;
    }

    public Notices simulated() {
        simulated = true;
        return this;
    }

    public Notices record(int number) {
        recordNumber = number;
        return this;
    }

    public Notices triggeredAt(Instant value) {
        triggerTime = value;
        return this;
    }

    public Notices issuedAfter(int seconds) {
        secondsAfterTrigger = seconds;
        return this;
    }

    public Notices at(double raDegrees, double decDegrees, double radius) {
        ra = raDegrees;
        dec = decDegrees;
        errorRadius = radius;
        return this;
    }

    public NormalizedNotice build() {
        String content = String.join("|", type.name(), String.valueOf(recordNumber),
                String.valueOf(secondsAfterTrigger), String.valueOf(ra), String.valueOf(dec));
        return new NormalizedNotice(
                mission, null, externalId, name, Messenger.ELECTROMAGNETIC, type, test, simulated, recordNumber,
                triggerTime, triggerTime.plusSeconds(secondsAfterTrigger),
                triggerTime.plusSeconds(secondsAfterTrigger + 1), ra, dec, errorRadius,
                ra == null ? null : 0.9, null, null, "gcn.notices.test", "hash:" + content,
                "{\"id\": \"" + externalId + "\"}");
    }
}
