package io.skyburst.events.stream;

import java.nio.charset.StandardCharsets;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

@Configuration
class StreamConfig {

    @Bean
    RedisMessageListenerContainer eventChanges(RedisConnectionFactory redis, StreamHub hub) {
        var container = new RedisMessageListenerContainer();
        container.setConnectionFactory(redis);
        container.addMessageListener(
                (message, pattern) -> hub.broadcast(new String(message.getBody(), StandardCharsets.UTF_8)),
                new ChannelTopic(StreamHub.CHANNEL));
        return container;
    }
}
