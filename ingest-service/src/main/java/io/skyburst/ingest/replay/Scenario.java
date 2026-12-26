package io.skyburst.ingest.replay;

import java.util.List;
import tools.jackson.databind.JsonNode;

/**
 * A simulated event as a series of notices.
 *
 * <p>Notice text may contain {@code ${run}}, replaced by an identifier of the current run, and
 * {@code ${T+1.5}}, replaced by the UTC time 1.5 seconds after the scenario started.
 *
 * @param startAfterSeconds delay from the beginning of the run
 */
record Scenario(String name, double startAfterSeconds, List<Step> steps) {

    /** @param afterSeconds delay from the start of the scenario */
    record Step(double afterSeconds, String topic, JsonNode notice) {
    }
}
