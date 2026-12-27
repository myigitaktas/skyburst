package io.skyburst.events;

import static io.skyburst.events.Notices.TRIGGER;
import static io.skyburst.events.Notices.notice;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.NormalizedNotice;
import io.skyburst.contract.Topics;
import io.skyburst.events.event.NoticeRecorder;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.test.utils.KafkaTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.kafka.KafkaContainer;
import org.testcontainers.postgresql.PostgreSQLContainer;
import tools.jackson.databind.json.JsonMapper;

@Testcontainers(parallel = true)
@SpringBootTest(properties = {
    "skyburst.source-mode=gcn",
    "skyburst.news.feeds=" // no visits to real websites
})
@AutoConfigureMockMvc
class EventServiceIntegrationTest {

    @Container
    @ServiceConnection
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:17-alpine");

    // The start script can fail with "Text file busy" when Docker is slow, so a failed start is repeated.
    @Container
    @ServiceConnection
    static final KafkaContainer KAFKA =
            new KafkaContainer("apache/kafka:4.4.0").withStartupAttempts(3);

    @Container
    @ServiceConnection(name = "redis")
    static final GenericContainer<?> REDIS =
            new GenericContainer<>("redis:8-alpine").withExposedPorts(6379);

    private final UUID owner = UUID.randomUUID();

    @Autowired
    private NoticeRecorder recorder;

    @Autowired
    private KafkaTemplate<String, String> kafka;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcClient jdbc;

    @Autowired
    private JsonMapper json;

    @BeforeEach
    void clearDatabase() {
        jdbc.sql("TRUNCATE sky_event, event_revision, watch, notification, news_item").update();
    }

    @Test
    void redeliveredNoticeIsStoredOnce() throws Exception {
        NormalizedNotice first = notice("1").at(100, 10, 5).build();
        send(first);
        send(first);
        send(notice("1").type(AlertType.UPDATE).issuedAfter(20).at(101, 10, 1).build());

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() ->
                mvc.perform(get("/api/events"))
                        .andExpect(jsonPath("$.events.length()").value(1))
                        .andExpect(jsonPath("$.events[0].revisionCount").value(2))
                        .andExpect(jsonPath("$.events[0].errorRadius").value(1.0)));
    }

    @Test
    void unusableMessageIsSetAsideWithoutBlockingTheNext() throws Exception {
        kafka.send(Topics.NOTICES, "MAXI:2", "broken").get();
        send(notice("2").build());

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() ->
                mvc.perform(get("/api/events")).andExpect(jsonPath("$.events[0].externalId").value("2")));
        var config = KafkaTestUtils.consumerProps(KAFKA.getBootstrapServers(), "test-dlt");
        try (var consumer = new KafkaConsumer<>(config, new StringDeserializer(), new StringDeserializer())) {
            consumer.subscribe(List.of(Topics.DEAD_LETTER));
            assertThat(KafkaTestUtils.getSingleRecord(consumer, Topics.DEAD_LETTER).value()).isEqualTo("broken");
        }
    }

    @Test
    void concurrentNoticesOfOneEventAreAllApplied() throws Exception {
        List<Callable<Boolean>> tasks = IntStream.rangeClosed(1, 20)
                .<Callable<Boolean>>mapToObj(number -> () -> recorder.record(
                        notice("3").record(number).issuedAfter(number).at(number, 0, 1).build()))
                .toList();
        try (var threads = Executors.newFixedThreadPool(8)) {
            for (Future<Boolean> stored : threads.invokeAll(tasks)) {
                assertThat(stored.get()).isTrue();
            }
        }

        mvc.perform(get("/api/events"))
                .andExpect(jsonPath("$.events.length()").value(1))
                .andExpect(jsonPath("$.events[0].revisionCount").value(20))
                .andExpect(jsonPath("$.events[0].ra").value(20.0));
    }

    @Test
    void pagesThroughEventsNewestFirst() throws Exception {
        for (int minute = 0; minute < 3; minute++) {
            recorder.record(notice("p" + minute).triggeredAt(TRIGGER.plusSeconds(60L * minute)).build());
        }

        MvcResult first = mvc.perform(get("/api/events?limit=2"))
                .andExpect(jsonPath("$.events[0].externalId").value("p2"))
                .andExpect(jsonPath("$.events[1].externalId").value("p1"))
                .andReturn();
        String next = json.readTree(first.getResponse().getContentAsString()).path("next").asString();

        mvc.perform(get("/api/events").param("limit", "2").param("after", next))
                .andExpect(jsonPath("$.events.length()").value(1))
                .andExpect(jsonPath("$.events[0].externalId").value("p0"))
                .andExpect(jsonPath("$.next").isEmpty());
        mvc.perform(get("/api/events?after=nonsense")).andExpect(status().isBadRequest());
    }

    @Test
    void hidesTestNoticesUnlessAsked() throws Exception {
        recorder.record(notice("4").test().build());

        mvc.perform(get("/api/events")).andExpect(jsonPath("$.events").isEmpty());
        mvc.perform(get("/api/events?includeTests=true")).andExpect(jsonPath("$.events.length()").value(1));
    }

    @Test
    void neverMixesSimulatedEventsWithRealOnes() throws Exception {
        addWatch("{\"name\": \"Everything\"}");
        recorder.record(notice("real").build());
        recorder.record(notice("invented").simulated().build());

        mvc.perform(get("/api/events"))
                .andExpect(jsonPath("$.events.length()").value(1))
                .andExpect(jsonPath("$.events[0].externalId").value("real"));
        mvc.perform(get("/api/notifications").header("X-Watcher-Id", owner))
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void tellsWhenTheSourceWasLastHeardOf() throws Exception {
        kafka.send(Topics.CONTACT, "2026-03-01T10:00:00Z").get();

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() ->
                mvc.perform(get("/api/source"))
                        .andExpect(jsonPath("$.mode").value("GCN"))
                        .andExpect(jsonPath("$.lastContact").value("2026-03-01T10:00:00Z")));
    }

    @Test
    void showsHistoryAndRelatedEvents() throws Exception {
        recorder.record(notice("5").at(100, 10, 2).build());
        recorder.record(notice("6").mission("Swift").at(101, 10, 0.1).build());
        recorder.record(notice("7").mission("IceCube").at(250, 10, 0.1).build());
        UUID id = jdbc.sql("SELECT id FROM sky_event WHERE external_id = '5'").query(UUID.class).single();
        long revision = jdbc.sql("SELECT id FROM event_revision WHERE event_id = :id")
                .param("id", id).query(Long.class).single();

        mvc.perform(get("/api/events/" + id))
                .andExpect(jsonPath("$.revisions.length()").value(1))
                .andExpect(jsonPath("$.related.length()").value(1))
                .andExpect(jsonPath("$.related[0].event.mission").value("Swift"))
                .andExpect(jsonPath("$.related[0].positionsAgree").value(true));
        mvc.perform(get("/api/events/" + id + "/revisions/" + revision + "/raw"))
                .andExpect(jsonPath("$.id").value("5"));
        mvc.perform(get("/api/events/" + UUID.randomUUID())).andExpect(status().isNotFound());
    }

    @Test
    void notifiesWatchersOnceAndAboutTheRetraction() throws Exception {
        addWatch("""
                {"name": "Near the pole", "ra": 0, "dec": 80, "radius": 12}
                """);

        recorder.record(notice("far").at(0, 0, 1).build());
        recorder.record(notice("8").at(180, 89, 1).build());
        recorder.record(notice("8").type(AlertType.UPDATE).issuedAfter(20).at(180, 88, 1).build());
        recorder.record(notice("8").type(AlertType.RETRACTION).issuedAfter(30).build());
        recorder.record(notice("far").type(AlertType.RETRACTION).issuedAfter(30).build());

        mvc.perform(get("/api/notifications").header("X-Watcher-Id", owner))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].alertType").value("RETRACTION"))
                .andExpect(jsonPath("$[1].alertType").value("INITIAL"))
                .andExpect(jsonPath("$[1].watchName").value("Near the pole"));
        mvc.perform(get("/api/notifications").header("X-Watcher-Id", UUID.randomUUID()))
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void watchesBelongToTheirOwner() throws Exception {
        String id = addWatch("{\"name\": \"Everything from Swift\", \"mission\": \"Swift\"}");
        recorder.record(notice("9").mission("Swift").build());

        mvc.perform(delete("/api/watches/" + id).header("X-Watcher-Id", UUID.randomUUID()))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/api/watches/" + id).header("X-Watcher-Id", owner))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/watches").header("X-Watcher-Id", owner)).andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void limitsTheNumberOfWatches() throws Exception {
        for (int i = 0; i < 20; i++) {
            addWatch("{\"name\": \"Watch " + i + "\"}");
        }

        mvc.perform(post("/api/watches").header("X-Watcher-Id", owner).contentType(APPLICATION_JSON)
                        .content("{\"name\": \"One too many\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void limitsTheWatchesOfAllVisitorsTogether() throws Exception {
        jdbc.sql("""
                INSERT INTO watch (id, owner, name)
                SELECT gen_random_uuid(), gen_random_uuid(), 'Watch' FROM generate_series(1, 5000)
                """).update();

        mvc.perform(post("/api/watches").header("X-Watcher-Id", owner).contentType(APPLICATION_JSON)
                        .content("{\"name\": \"One too many\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsAnIncompleteRegion() throws Exception {
        mvc.perform(post("/api/watches").header("X-Watcher-Id", owner).contentType(APPLICATION_JSON)
                        .content("{\"name\": \"Half a circle\", \"ra\": 10}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void announcesChangesToConnectedBrowsers() throws Exception {
        MvcResult stream = mvc.perform(get("/api/stream")).andReturn();

        recorder.record(notice("10").build());

        UUID id = jdbc.sql("SELECT id FROM sky_event").query(UUID.class).single();
        await().atMost(Duration.ofSeconds(10)).untilAsserted(() ->
                assertThat(stream.getResponse().getContentAsString())
                        .contains("event:event-changed")
                        .contains("data: " + id));
    }

    @Test
    void listsTheNews() throws Exception {
        jdbc.sql("""
                INSERT INTO news_item VALUES
                    ('https://example.org/1', 'NASA', 'Title', 'Summary', '2026-12-18T11:00:00Z')
                """).update();

        mvc.perform(get("/api/news"))
                .andExpect(jsonPath("$[0].title").value("Title"))
                .andExpect(jsonPath("$[0].link").value("https://example.org/1"))
                .andExpect(jsonPath("$[0].publishedAt").value("2026-12-18T11:00:00Z"));
    }

    private void send(NormalizedNotice notice) throws Exception {
        kafka.send(Topics.NOTICES, notice.eventKey(), json.writeValueAsString(notice)).get();
    }

    private String addWatch(String body) throws Exception {
        MvcResult added = mvc.perform(post("/api/watches").header("X-Watcher-Id", owner)
                        .contentType(APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn();
        return json.readTree(added.getResponse().getContentAsString()).path("id").asString();
    }
}
