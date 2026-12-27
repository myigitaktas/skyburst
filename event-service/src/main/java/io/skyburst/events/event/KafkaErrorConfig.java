package io.skyburst.events.event;

import io.skyburst.contract.Topics;
import java.time.DateTimeException;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.TopicPartition;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.ExponentialBackOff;
import tools.jackson.core.JacksonException;

@Configuration
class KafkaErrorConfig {

    private static final Logger log = LoggerFactory.getLogger(KafkaErrorConfig.class);

    private static final int NOTICE_PARTITIONS = 3;

    /**
     * An unavailable database is worth waiting for, so most failures are retried until they succeed. A message
     * that can never be stored goes to the dead letter topic instead of blocking the ones behind it.
     */
    @Bean
    DefaultErrorHandler kafkaErrorHandler(KafkaTemplate<String, String> kafka) {
        var recoverer = new DeadLetterPublishingRecoverer(
                kafka, (message, exception) -> new TopicPartition(Topics.DEAD_LETTER, 0));
        var backOff = new ExponentialBackOff(500, 2);
        backOff.setMaxInterval(30_000);
        var handler = new DefaultErrorHandler(recoverer, backOff);
        handler.addNotRetryableExceptions(
                JacksonException.class, DateTimeException.class, DataIntegrityViolationException.class);
        handler.setRetryListeners((message, exception, attempt) -> log.warn(
                "Attempt {} to store {}-{}@{} failed",
                attempt, message.topic(), message.partition(), message.offset(), exception));
        return handler;
    }

    @Bean
    NewTopic noticesTopic() {
        return TopicBuilder.name(Topics.NOTICES).partitions(NOTICE_PARTITIONS).replicas(1).build();
    }

    @Bean
    NewTopic contactTopic() {
        return TopicBuilder.name(Topics.CONTACT).partitions(1).replicas(1).build();
    }

    @Bean
    NewTopic deadLetterTopic() {
        return TopicBuilder.name(Topics.DEAD_LETTER).partitions(1).replicas(1).build();
    }
}
