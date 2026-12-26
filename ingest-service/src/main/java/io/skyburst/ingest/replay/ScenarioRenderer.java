package io.skyburst.ingest.replay;

import java.time.Instant;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

/** Fills in a scenario's placeholders and moves it to a different part of the sky on every run. */
final class ScenarioRenderer {

    private static final Pattern RELATIVE_TIME = Pattern.compile("\\$\\{T([+-]\\d+(?:\\.\\d+)?)}");

    private ScenarioRenderer() {
    }

    static String render(JsonNode notice, String run, double rotation, Instant start) {
        ObjectNode copy = (ObjectNode) notice.deepCopy();
        if (copy.path("ra").isNumber()) {
            copy.put("ra", Math.round((copy.path("ra").doubleValue() + rotation) % 360 * 1000) / 1000.0);
        }
        Matcher times = RELATIVE_TIME.matcher(copy.toString());
        return times.replaceAll(match -> offset(start, match.group(1)).toString())
                .replace("${run}", run);
    }

    private static Instant offset(Instant start, String seconds) {
        return start.plusMillis(Math.round(Double.parseDouble(seconds) * 1000));
    }
}
