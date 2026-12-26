package io.skyburst.ingest.replay;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/** @param pause how long to wait after the last scenario before starting over */
@ConfigurationProperties("skyburst.replay")
public record ReplayProperties(@DefaultValue("true") boolean enabled, @DefaultValue("5m") Duration pause) {
}
