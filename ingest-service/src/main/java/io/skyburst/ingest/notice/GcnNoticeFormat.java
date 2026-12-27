package io.skyburst.ingest.notice;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.Messenger;
import io.skyburst.contract.NormalizedNotice;
import io.skyburst.contract.Sky;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

/**
 * Notices that follow the GCN unified schema ({@code gcn.notices.*}).
 *
 * <p>The schema leaves most fields optional, so an omitted field is normal. Only an event identifier and a
 * time are required here.
 */
class GcnNoticeFormat implements NoticeFormat {

    private static final String PREFIX = "gcn.notices.";

    /** Mission names by topic segment. Several missions do not repeat their name in the payload. */
    private static final Map<String, String> MISSIONS = Map.ofEntries(
            Map.entry("chime", "CHIME"),
            Map.entry("dsa110", "DSA-110"),
            Map.entry("einstein_probe", "Einstein Probe"),
            Map.entry("fermi", "Fermi"),
            Map.entry("icecube", "IceCube"),
            Map.entry("km3net", "KM3NeT"),
            Map.entry("maxi", "MAXI"),
            Map.entry("snews2", "SNEWS"),
            Map.entry("superk", "Super-Kamiokande"),
            Map.entry("svom", "SVOM"),
            Map.entry("swift", "Swift"));

    private static final Set<String> NEUTRINO_DETECTORS = Set.of("icecube", "km3net", "snews2", "superk");

    private static final Set<String> TEST_TENSES = Set.of("test", "injection", "commanded");

    /** Embedded probability maps can be megabytes of base64 and are not used by this platform. */
    private static final String EMBEDDED_MAP = "healpix_file";

    private static final double DEFAULT_CONTAINMENT = 0.9;

    @Override
    public boolean supports(String topic) {
        return topic.startsWith(PREFIX);
    }

    @Override
    public NormalizedNotice read(RawNotice raw, JsonNode json) {
        String segment = raw.topic().substring(PREFIX.length()).split("\\.")[0];
        String externalId = externalId(json);
        Instant statedAlertTime = Fields.time(json, "alert_datetime");
        Instant alertTime = statedAlertTime != null ? statedAlertTime : raw.publishedAt();
        Instant triggerTime = Fields.time(json, "trigger_time");

        Double ra = rightAscension(json);
        Double dec = Fields.number(json, "dec");
        boolean localized = ra != null && dec != null;
        if (localized) {
            Fields.requireOnSphere(ra, dec);
        }

        return new NormalizedNotice(
                mission(segment, json),
                Fields.text(json, "instrument"),
                externalId,
                Fields.text(json, "event_name"),
                messenger(segment, json),
                alertType(json),
                isTest(json),
                raw.simulated(),
                Fields.integer(json, "record_number"),
                triggerTime != null ? triggerTime : alertTime,
                alertTime,
                raw.receivedAt(),
                localized ? ra : null,
                localized ? dec : null,
                localized ? errorRadius(json, ra, dec) : null,
                localized ? containment(json) : null,
                Fields.number(json, "far"),
                classification(json),
                raw.topic(),
                Fields.sha256(raw.payload()),
                storedPayload(raw, json));
    }

    private static String externalId(JsonNode json) {
        String id = Fields.text(json, "id");
        if (id == null) {
            // IceCube follow-up searches are identified by the gravitational-wave event they follow.
            id = Fields.text(json, "ref_ID");
        }
        if (id == null) {
            throw new UnreadableNoticeException("Notice has no event id");
        }
        return id;
    }

    private static String mission(String segment, JsonNode json) {
        String known = MISSIONS.get(segment);
        if (known != null) {
            return known;
        }
        String stated = Fields.text(json, "mission");
        return stated != null ? stated : segment;
    }

    private static Messenger messenger(String segment, JsonNode json) {
        String stated = Fields.text(json, "messenger");
        if (stated == null) {
            return NEUTRINO_DETECTORS.contains(segment) ? Messenger.NEUTRINO : Messenger.ELECTROMAGNETIC;
        }
        return switch (stated) {
            case "Neutrino" -> Messenger.NEUTRINO;
            case "GW" -> Messenger.GRAVITATIONAL_WAVE;
            default -> Messenger.ELECTROMAGNETIC;
        };
    }

    private static boolean isTest(JsonNode json) {
        return TEST_TENSES.contains(json.path("alert_tense").asString("current")) || isUnlabelledDrill(json);
    }

    /**
     * SNEWS does not label all of its drills. They give away that they are invented by stating the same time for
     * every detector, down to the last digit, although the detectors are spread over the world.
     */
    private static boolean isUnlabelledDrill(JsonNode json) {
        JsonNode times = json.path("event_times_utc");
        return times.size() > 1 && times.valueStream().distinct().count() == 1;
    }

    /** Super-Kamiokande counts from -180 to 180 degrees, everybody else from 0 to 360. */
    private static Double rightAscension(JsonNode json) {
        Double ra = Fields.number(json, "ra");
        return ra != null && ra < 0 && ra >= -180 ? Double.valueOf(ra + 360) : ra;
    }

    private static AlertType alertType(JsonNode json) {
        String stated = json.path("alert_type").asString("initial");
        return switch (stated) {
            case "initial" -> AlertType.INITIAL;
            case "subsequent" -> AlertType.SUBSEQUENT;
            case "update" -> AlertType.UPDATE;
            case "retraction" -> AlertType.RETRACTION;
            default -> throw new UnreadableNoticeException("Unknown alert type: " + stated);
        };
    }

    /**
     * Reduces the uncertainty region to a circle that contains it. Missions state it as a radius, as an
     * ellipse ({@code [major, minor, angle]}) or, for MAXI scans, as the corners of a rectangle.
     */
    private static Double errorRadius(JsonNode json, double ra, double dec) {
        double radius = 0;
        JsonNode region = json.path("ra_dec_error");
        if (region.isNumber()) {
            radius = region.doubleValue();
        } else if (region.isArray()) {
            radius = Math.max(region.path(0).asDouble(0), region.path(1).asDouble(0));
        } else {
            for (JsonNode corner : json.path("rectangular_error_corners")) {
                radius = Math.max(
                        radius,
                        Sky.separation(ra, dec, corner.path(0).asDouble(0), corner.path(1).asDouble(0)));
            }
        }
        return radius > 0 ? radius : null;
    }

    private static double containment(JsonNode json) {
        Double stated = Fields.number(json, "containment_probability");
        return stated != null ? stated : DEFAULT_CONTAINMENT;
    }

    private static String classification(JsonNode json) {
        JsonNode value = json.path("classification");
        return value.isObject() ? Fields.mostLikely(value) : Fields.text(json, "classification");
    }

    private static String storedPayload(RawNotice raw, JsonNode json) {
        if (!json.has(EMBEDDED_MAP)) {
            return raw.payload();
        }
        return ((ObjectNode) json).without(EMBEDDED_MAP).toString();
    }
}
