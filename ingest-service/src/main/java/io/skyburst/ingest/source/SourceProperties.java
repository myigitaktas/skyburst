package io.skyburst.ingest.source;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

/**
 * Where upstream notices come from.
 *
 * @param mode    REPLAY reads simulated scenarios from the local broker, GCN reads NASA's live broker
 * @param topics  what to read from NASA's broker
 * @param groupId consumer group on the upstream broker, whose offsets decide where a restart resumes
 */
@Validated
@ConfigurationProperties("skyburst.source")
public record SourceProperties(
        @NotNull @DefaultValue("REPLAY") Mode mode,
        @NotEmpty List<String> topics,
        @NotEmpty String groupId,
        @NotNull Gcn gcn) {

    public enum Mode {
        REPLAY,
        GCN
    }

    public record Gcn(String bootstrapServers, String tokenUrl, String clientId, String clientSecret) {

        @Override
        public String toString() {
            return "Gcn[bootstrapServers=" + bootstrapServers + ", credentials hidden]";
        }
    }
}
