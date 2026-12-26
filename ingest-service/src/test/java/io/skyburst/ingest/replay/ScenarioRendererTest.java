package io.skyburst.ingest.replay;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class ScenarioRendererTest {

    private final JsonMapper json = JsonMapper.shared();

    @Test
    void fillsPlaceholdersAndRotatesThePosition() {
        JsonNode template = json.readTree("""
                {"id": ["SIM-${run}"], "trigger_time": "${T-1.5}", "alert_datetime": "${T+20}", "ra": 300, "dec": 5}
                """);

        String rendered =
                ScenarioRenderer.render(template, "42", 90, Instant.parse("2026-03-01T10:00:00Z"));

        assertThat(json.readTree(rendered)).isEqualTo(json.readTree("""
                {"id": ["SIM-42"], "trigger_time": "2026-03-01T09:59:58.500Z",
                 "alert_datetime": "2026-03-01T10:00:20Z", "ra": 30.0, "dec": 5}
                """));
    }
}
