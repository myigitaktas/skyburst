package io.skyburst.ingest.replay;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaAdmin.NewTopics;

/** Creates local stand-ins for the upstream topics. In GCN mode they exist on NASA's broker instead. */
@Configuration
@ConditionalOnProperty(name = "skyburst.source.mode", havingValue = "replay")
class ReplayTopicsConfig {

    @Bean
    NewTopics replayTopics(ReplayProperties replay) {
        return new NewTopics(replay.topics().stream()
                .map(topic -> TopicBuilder.name(topic).partitions(1).replicas(1).build())
                .toArray(NewTopic[]::new));
    }
}
