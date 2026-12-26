package io.skyburst.events.event;

import static io.skyburst.events.Notices.notice;
import static org.assertj.core.api.Assertions.assertThat;

import io.skyburst.events.Notices;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class RelatedEventsTest {

    private final SkyEvent burst = event(notice("burst").at(359.5, 0, 1));

    @Test
    void keepsOverlappingAndUnlocalizedEventsOnly() {
        SkyEvent overlapping = event(notice("overlapping").at(1, 0, 1));
        SkyEvent farAway = event(notice("far").at(90, 0, 5));
        SkyEvent unlocalized = event(notice("unlocalized"));

        List<RelatedEvent> related = RelatedEvents.among(burst, List.of(unlocalized, farAway, overlapping));

        assertThat(related).extracting(match -> match.event().externalId())
                .containsExactly("overlapping", "unlocalized");
        assertThat(related.getFirst().positionsAgree()).isTrue();
        assertThat(related.getLast().positionsAgree()).isNull();
    }

    private static SkyEvent event(Notices notice) {
        return EventProjection.project(UUID.randomUUID(), List.of(notice.build()));
    }
}
