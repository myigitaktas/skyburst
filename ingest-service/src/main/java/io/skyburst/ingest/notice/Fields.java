package io.skyburst.ingest.notice;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAccessor;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.Map;
import tools.jackson.databind.JsonNode;

/** Reads fields whose type or notation differs between missions. */
final class Fields {

    private Fields() {
    }

    /** Identifiers and names arrive as a string, a number or a list. The first list entry is the primary one. */
    static String text(JsonNode node, String field) {
        JsonNode value = node.path(field);
        if (value.isArray()) {
            value = value.path(0);
        }
        if (!value.isString() && !value.isNumber()) {
            return null;
        }
        String text = value.asString().strip();
        return text.isEmpty() ? null : text;
    }

    static Double number(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isNumber() ? value.doubleValue() : null;
    }

    static Integer integer(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isIntegralNumber() && value.canConvertToInt() ? value.intValue() : null;
    }

    /** Times are always UTC, but some missions omit the zone or separate date and time with a space. */
    static Instant time(JsonNode node, String field) {
        return time(text(node, field), field);
    }

    static Instant time(String text, String field) {
        if (text == null) {
            return null;
        }
        try {
            TemporalAccessor parsed = DateTimeFormatter.ISO_DATE_TIME.parseBest(
                    text.replace(' ', 'T'), OffsetDateTime::from, LocalDateTime::from);
            return parsed instanceof OffsetDateTime offset
                    ? offset.toInstant()
                    : ((LocalDateTime) parsed).toInstant(ZoneOffset.UTC);
        } catch (DateTimeException e) {
            throw new UnreadableNoticeException("Unreadable time in " + field + ": " + text, e);
        }
    }

    /** Picks the most probable class from a {@code {"BNS": 0.9, "BBH": 0.1}} style object. */
    static String mostLikely(JsonNode probabilities) {
        return probabilities.properties().stream()
                .filter(entry -> entry.getValue().isNumber() && entry.getValue().doubleValue() > 0)
                .max(Comparator.comparingDouble(entry -> entry.getValue().doubleValue()))
                .map(Map.Entry::getKey)
                .orElse(null);
    }

    static void requireOnSphere(double ra, double dec) {
        if (ra < 0 || ra > 360 || dec < -90 || dec > 90) {
            throw new UnreadableNoticeException("Position outside the sky: ra=" + ra + ", dec=" + dec);
        }
    }

    static String sha256(String payload) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Every Java platform provides SHA-256", e);
        }
    }
}
