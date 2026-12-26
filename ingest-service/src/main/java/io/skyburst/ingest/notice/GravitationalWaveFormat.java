package io.skyburst.ingest.notice;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.Messenger;
import io.skyburst.contract.NormalizedNotice;
import java.time.Instant;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

/**
 * Public alerts of the LIGO, Virgo and KAGRA detectors, which predate the GCN unified schema.
 *
 * <p>Their localization is an all-sky probability map rather than a point, so these events carry no position.
 */
class GravitationalWaveFormat implements NoticeFormat {

    static final String TOPIC = "igwn.gwalert";

    private static final String MISSION = "LIGO/Virgo/KAGRA";

    @Override
    public boolean supports(String topic) {
        return TOPIC.equals(topic);
    }

    @Override
    public NormalizedNotice read(RawNotice raw, JsonNode json) {
        String id = Fields.text(json, "superevent_id");
        if (id == null) {
            throw new UnreadableNoticeException("Alert has no superevent_id");
        }
        Instant created = Fields.time(json, "time_created");
        Instant alertTime = created != null ? created : raw.publishedAt();

        JsonNode event = json.path("event"); // null in retractions
        Instant mergerTime = Fields.time(event, "time");
        boolean test = !id.startsWith("S"); // MS and TS identifiers are mock and test events

        return new NormalizedNotice(
                MISSION,
                detectors(event),
                id,
                id,
                Messenger.GRAVITATIONAL_WAVE,
                alertType(json.path("alert_type").asString("")),
                test,
                raw.simulated(),
                null,
                mergerTime != null ? mergerTime : alertTime,
                alertTime,
                raw.receivedAt(),
                null,
                null,
                null,
                null,
                Fields.number(event, "far"),
                Fields.mostLikely(event.path("classification")),
                raw.topic(),
                Fields.sha256(raw.payload()),
                withoutSkyMap(json));
    }

    private static AlertType alertType(String stated) {
        return switch (stated) {
            case "EARLYWARNING", "EARLY_WARNING", "PRELIMINARY" -> AlertType.INITIAL;
            case "INITIAL", "UPDATE" -> AlertType.UPDATE; // INITIAL means "vetted by a person" here
            case "RETRACTION" -> AlertType.RETRACTION;
            default -> throw new UnreadableNoticeException("Unknown alert type: " + stated);
        };
    }

    private static String detectors(JsonNode event) {
        StringBuilder names = new StringBuilder();
        for (JsonNode detector : event.path("instruments")) {
            names.append(names.isEmpty() ? "" : ", ").append(detector.asString());
        }
        return names.isEmpty() ? null : names.toString();
    }

    private static String withoutSkyMap(JsonNode json) {
        if (json.path("event") instanceof ObjectNode event) {
            event.remove("skymap");
        }
        if (json.path("external_coinc") instanceof ObjectNode coincidence) {
            coincidence.remove("combined_skymap");
        }
        return json.toString();
    }
}
