package io.skyburst.ingest.replay;

import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.SmartLifecycle;
import org.springframework.core.io.ClassPathResource;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/**
 * Plays simulated notices into the upstream topics of the local broker, so the platform can be run and
 * demonstrated without NASA credentials. Everything after the topic is the same code that handles live data.
 */
@Component
@ConditionalOnExpression("'${skyburst.source.mode}'.equalsIgnoreCase('replay') && ${skyburst.replay.enabled:true}")
class ReplayRunner implements SmartLifecycle {

    private static final Logger log = LoggerFactory.getLogger(ReplayRunner.class);

    private static final DateTimeFormatter RUN_ID =
            DateTimeFormatter.ofPattern("yyMMddHHmmss").withZone(ZoneOffset.UTC);

    private final KafkaTemplate<String, String> kafka;
    private final ReplayProperties properties;
    private final List<Scenario> scenarios;
    private ScheduledExecutorService scheduler;

    ReplayRunner(KafkaTemplate<String, String> kafka, ReplayProperties properties, JsonMapper json)
            throws IOException {
        this.kafka = kafka;
        this.properties = properties;
        try (InputStream file = new ClassPathResource("replay/scenarios.json").getInputStream()) {
            this.scenarios = json.readValue(file, new TypeReference<>() { });
        }
    }

    @Override
    public void start() {
        scheduler = Executors.newSingleThreadScheduledExecutor(
                Thread.ofPlatform().name("replay").daemon().factory());
        scheduler.execute(this::startRun);
    }

    @Override
    public void stop() {
        scheduler.shutdownNow();
        scheduler = null;
    }

    @Override
    public boolean isRunning() {
        return scheduler != null;
    }

    private void startRun() {
        Instant now = Instant.now();
        String run = RUN_ID.format(now);
        double rotation = ThreadLocalRandom.current().nextInt(360);
        log.info("Starting replay run {} with {} scenarios", run, scenarios.size());

        long lastStep = 0;
        for (Scenario scenario : scenarios) {
            long scenarioDelay = Math.round(scenario.startAfterSeconds() * 1000);
            Instant start = now.plusMillis(scenarioDelay);
            for (Scenario.Step step : scenario.steps()) {
                String notice = ScenarioRenderer.render(step.notice(), run, rotation, start);
                long delay = scenarioDelay + Math.round(step.afterSeconds() * 1000);
                scheduler.schedule(() -> send(step.topic(), notice), delay, TimeUnit.MILLISECONDS);
                lastStep = Math.max(lastStep, delay);
            }
        }
        scheduler.schedule(this::startRun, lastStep + properties.pause().toMillis(), TimeUnit.MILLISECONDS);
    }

    private void send(String topic, String notice) {
        try {
            kafka.send(topic, notice).whenComplete((sent, failure) -> {
                if (failure != null) {
                    log.warn("Replay notice for {} was not sent", topic, failure);
                }
            });
        } catch (RuntimeException e) {
            log.warn("Replay notice for {} was not sent", topic, e);
        }
    }
}
