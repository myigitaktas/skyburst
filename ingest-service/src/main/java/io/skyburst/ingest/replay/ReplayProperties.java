package io.skyburst.ingest.replay;

import jakarta.validation.constraints.NotEmpty;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

/**
 * @param topics local stand-ins for topics of GCN, which the scenarios are sent to
 * @param pause  how long to wait after the last scenario before starting over
 */
@Validated
@ConfigurationProperties("skyburst.replay")
public record ReplayProperties(
        @DefaultValue("true") boolean enabled, @NotEmpty List<String> topics, @DefaultValue("5m") Duration pause) {
}
