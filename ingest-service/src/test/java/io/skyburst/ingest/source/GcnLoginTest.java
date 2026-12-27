package io.skyburst.ingest.source;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import io.skyburst.ingest.source.SourceProperties.Gcn;
import io.skyburst.ingest.source.SourceProperties.Mode;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;

/** Signs in to a stand-in for NASA's login. The simulation never signs in, so nothing else would notice a mistake here. */
class GcnLoginTest {

    private final AtomicReference<String> authorization = new AtomicReference<>();
    private HttpServer login;

    @BeforeEach
    void startLogin() throws Exception {
        login = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        login.createContext("/token", exchange -> {
            authorization.set(exchange.getRequestHeaders().getFirst("Authorization"));
            byte[] answer = "{\"access_token\": \"%s\", \"token_type\": \"Bearer\"}".formatted(token()).getBytes(UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, answer.length);
            exchange.getResponseBody().write(answer);
            exchange.close();
        });
        login.start();
    }

    @AfterEach
    void stopLogin() {
        login.stop(0);
        System.clearProperty("org.apache.kafka.sasl.oauthbearer.allowed.urls");
    }

    @Test
    void signsInWithTheCredentials() {
        String url = "http://localhost:" + login.getAddress().getPort() + "/token";
        var gcn = new Gcn("localhost:1", url, "some-id", "some-secret");
        var source = new SourceProperties(Mode.GCN, List.of("some-topic"), "some-group", gcn);
        var factory = new UpstreamKafkaConfig()
                .upstreamListenerFactory(new DefaultKafkaConsumerFactory<>(Map.of()), source);

        factory.getConsumerFactory().createConsumer().close();

        assertThat(authorization.get()).isEqualTo("Basic " + base64("some-id:some-secret"));
    }

    private static String token() {
        long now = Instant.now().getEpochSecond();
        String claims = "{\"sub\": \"some-id\", \"scope\": \"some-scope\", \"iat\": %d, \"exp\": %d}"
                .formatted(now, now + 3600);
        return base64Url("{\"alg\": \"RS256\"}") + "." + base64Url(claims) + "." + base64Url("signature");
    }

    private static String base64(String text) {
        return Base64.getEncoder().encodeToString(text.getBytes(UTF_8));
    }

    private static String base64Url(String text) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(text.getBytes(UTF_8));
    }
}
