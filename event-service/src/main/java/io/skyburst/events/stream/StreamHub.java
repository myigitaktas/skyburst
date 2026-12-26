package io.skyburst.events.stream;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Tags;
import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter.SseEventBuilder;

/**
 * The browsers connected to this instance.
 *
 * <p>Announcements arrive through Redis because the instance that stored a notice is usually not the one a given
 * browser is connected to. They name the changed event only, and the browser fetches what it needs.
 */
@Component
public class StreamHub {

    public static final String CHANNEL = "skyburst:event-changes";

    private static final long NO_TIMEOUT = 0;

    private final Set<SseEmitter> browsers = ConcurrentHashMap.newKeySet();

    StreamHub(MeterRegistry metrics) {
        metrics.gaugeCollectionSize("skyburst.stream.browsers", Tags.empty(), browsers);
    }

    SseEmitter connect() {
        var browser = new SseEmitter(NO_TIMEOUT);
        browser.onCompletion(() -> browsers.remove(browser));
        browser.onError(error -> browsers.remove(browser));
        browsers.add(browser);
        // Sends the response headers right away, so that the browser knows it is connected.
        send(browser, SseEmitter.event().comment("connected"));
        return browser;
    }

    void broadcast(String eventId) {
        for (SseEmitter browser : browsers) {
            send(browser, SseEmitter.event().name("event-changed").data(eventId, MediaType.TEXT_PLAIN));
        }
    }

    /** Keeps proxies from closing quiet connections and reveals browsers that have gone away. */
    @Scheduled(fixedRate = 20_000)
    void keepAlive() {
        for (SseEmitter browser : browsers) {
            send(browser, SseEmitter.event().comment("keep-alive"));
        }
    }

    private void send(SseEmitter browser, SseEventBuilder message) {
        try {
            browser.send(message);
        } catch (IOException | IllegalStateException e) {
            browsers.remove(browser);
        }
    }
}
