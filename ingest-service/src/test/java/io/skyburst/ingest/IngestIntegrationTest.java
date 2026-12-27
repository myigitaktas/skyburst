package io.skyburst.ingest;

import static org.assertj.core.api.Assertions.assertThat;

import io.skyburst.contract.NormalizedNotice;
import io.skyburst.contract.Topics;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.test.utils.KafkaTestUtils;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.kafka.KafkaContainer;
import tools.jackson.databind.json.JsonMapper;

@Testcontainers
@SpringBootTest(properties = "skyburst.replay.enabled=false")
class IngestIntegrationTest {

    // The start script can fail with "Text file busy" when Docker is slow, so a failed start is repeated.
    @Container
    @ServiceConnection
    static final KafkaContainer KAFKA =
            new KafkaContainer("apache/kafka:4.4.0").withStartupAttempts(3);

    @Autowired
    private KafkaTemplate<String, String> kafka;

    @Autowired
    private JsonMapper json;

    @Test
    void forwardsReadableNoticesAndKeepsTheRest() throws Exception {
        String topic = "gcn.notices.maxi.gsc.unknown";
        kafka.send(topic, "not json").get();
        kafka.send(topic, "{\"id\": \"7\", \"ra\": 10, \"dec\": 20}").get();

        ConsumerRecord<String, String> accepted = single(Topics.NOTICES);
        assertThat(accepted.key()).isEqualTo("MAXI:7");
        NormalizedNotice notice = json.readValue(accepted.value(), NormalizedNotice.class);
        assertThat(notice.simulated()).isTrue();
        assertThat(notice.ra()).isEqualTo(10);

        ConsumerRecord<String, String> rejected = single(Topics.REJECTED);
        assertThat(rejected.value()).isEqualTo("not json");
        assertThat(rejected.headers().lastHeader("source-topic").value())
                .isEqualTo(topic.getBytes(StandardCharsets.UTF_8));
    }

    private static ConsumerRecord<String, String> single(String topic) {
        Map<String, Object> config =
                KafkaTestUtils.consumerProps(KAFKA.getBootstrapServers(), "test-" + topic);
        try (var consumer =
                new KafkaConsumer<>(config, new StringDeserializer(), new StringDeserializer())) {
            consumer.subscribe(List.of(topic));
            return KafkaTestUtils.getSingleRecord(consumer, topic, Duration.ofSeconds(20));
        }
    }
}
