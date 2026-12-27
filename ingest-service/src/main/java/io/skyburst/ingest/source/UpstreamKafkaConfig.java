package io.skyburst.ingest.source;

import io.skyburst.contract.Topics;
import io.skyburst.ingest.replay.ReplayProperties;
import io.skyburst.ingest.source.SourceProperties.Gcn;
import io.skyburst.ingest.source.SourceProperties.Mode;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import org.apache.kafka.clients.CommonClientConfigs;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.config.SaslConfigs;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.core.KafkaAdmin.NewTopics;
import org.springframework.kafka.listener.ContainerProperties.AckMode;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.StringUtils;
import org.springframework.util.backoff.ExponentialBackOff;

/**
 * The upstream consumer gets its own factory because in GCN mode it talks to a different cluster, with
 * different security settings, than the one normalized notices are published to.
 */
@Configuration
class UpstreamKafkaConfig {

    private static final Logger log = LoggerFactory.getLogger(UpstreamKafkaConfig.class);

    /** Kafka clients only request tokens from URLs that the JVM explicitly allows. */
    private static final String ALLOWED_TOKEN_URLS = "org.apache.kafka.sasl.oauthbearer.allowed.urls";

    /** GCN limits how often a client may ask for a token, so a refused one must not try again right away. */
    private static final Duration PAUSE_AFTER_REFUSAL = Duration.ofMinutes(10);

    private static final int NOTICE_PARTITIONS = 3;

    @Bean
    ConcurrentKafkaListenerContainerFactory<String, String> upstreamListenerFactory(
            ConsumerFactory<?, ?> local, SourceProperties source) {
        // An offset is committed only after its notice has been published downstream.
        return listenerFactory(local, source, AckMode.RECORD);
    }

    /** Never commits anything, so that a restart does not go through the heartbeats it has missed. */
    @Bean
    ConcurrentKafkaListenerContainerFactory<String, String> heartbeatListenerFactory(
            ConsumerFactory<?, ?> local, SourceProperties source) {
        return listenerFactory(local, source, AckMode.MANUAL);
    }

    private static ConcurrentKafkaListenerContainerFactory<String, String> listenerFactory(
            ConsumerFactory<?, ?> local, SourceProperties source, AckMode ackMode) {
        Map<String, Object> config = new HashMap<>(local.getConfigurationProperties());
        config.put(ConsumerConfig.GROUP_ID_CONFIG, source.groupId());
        config.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        config.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        config.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        config.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
        if (source.mode() == Mode.GCN) {
            connectToGcn(config, source.gcn());
        }

        var factory = new ConcurrentKafkaListenerContainerFactory<String, String>();
        factory.setConsumerFactory(new DefaultKafkaConsumerFactory<>(config));
        factory.getContainerProperties().setAckMode(ackMode);
        factory.getContainerProperties().setAuthExceptionRetryInterval(PAUSE_AFTER_REFUSAL);
        factory.setCommonErrorHandler(retryForever());
        return factory;
    }

    /** Read by {@link UpstreamListener} through an expression, since annotations need constant values. */
    @Bean
    String[] sourceTopics(SourceProperties source, ReplayProperties replay) {
        return (source.mode() == Mode.GCN ? source.topics() : replay.topics()).toArray(String[]::new);
    }

    @Bean
    NewTopics outputTopics() {
        return new NewTopics(
                TopicBuilder.name(Topics.NOTICES).partitions(NOTICE_PARTITIONS).replicas(1).build(),
                TopicBuilder.name(Topics.REJECTED).partitions(1).replicas(1).build(),
                TopicBuilder.name(Topics.CONTACT).partitions(1).replicas(1).build());
    }

    private static void connectToGcn(Map<String, Object> config, Gcn gcn) {
        if (!StringUtils.hasText(gcn.clientId()) || !StringUtils.hasText(gcn.clientSecret())) {
            throw new IllegalStateException(
                    "GCN mode needs GCN_CLIENT_ID and GCN_CLIENT_SECRET. Create them at https://gcn.nasa.gov/quickstart");
        }
        System.setProperty(ALLOWED_TOKEN_URLS, gcn.tokenUrl());
        config.put(CommonClientConfigs.BOOTSTRAP_SERVERS_CONFIG, gcn.bootstrapServers());
        config.put(CommonClientConfigs.SECURITY_PROTOCOL_CONFIG, "SASL_SSL");
        config.put(SaslConfigs.SASL_MECHANISM, "OAUTHBEARER");
        config.put(SaslConfigs.SASL_OAUTHBEARER_TOKEN_ENDPOINT_URL, gcn.tokenUrl());
        config.put(
                SaslConfigs.SASL_LOGIN_CALLBACK_HANDLER_CLASS,
                "org.apache.kafka.common.security.oauthbearer.OAuthBearerLoginCallbackHandler");
        config.put(
                SaslConfigs.SASL_JAAS_CONFIG,
                "org.apache.kafka.common.security.oauthbearer.OAuthBearerLoginModule required clientId=\"%s\" clientSecret=\"%s\";"
                        .formatted(gcn.clientId(), gcn.clientSecret()));
    }

    /** The only expected failure is an unreachable local broker. Waiting is better than losing a notice. */
    private static DefaultErrorHandler retryForever() {
        var backOff = new ExponentialBackOff(500, 2);
        backOff.setMaxInterval(30_000);
        var handler = new DefaultErrorHandler(backOff);
        handler.setRetryListeners((record, exception, attempt) -> log.warn(
                "Attempt {} to forward {}-{}@{} failed",
                attempt, record.topic(), record.partition(), record.offset(), exception));
        return handler;
    }
}
