package io.skyburst.events.watch;

import static org.assertj.core.api.Assertions.assertThat;

import io.skyburst.contract.Messenger;
import io.skyburst.events.event.EventStatus;
import io.skyburst.events.event.SkyEvent;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class WatchTest {

    @Test
    void emptyCriteriaAcceptEverything() {
        assertThat(watch(null, null, null, null, null).matches(event(null, null, null))).isTrue();
    }

    @Test
    void missionAndMessengerMustMatch() {
        SkyEvent event = event(null, null, null);

        assertThat(watch("IceCube", Messenger.NEUTRINO, null, null, null).matches(event)).isTrue();
        assertThat(watch("Swift", null, null, null, null).matches(event)).isFalse();
        assertThat(watch(null, Messenger.GRAVITATIONAL_WAVE, null, null, null).matches(event)).isFalse();
    }

    @Test
    void regionIncludesEventsWhoseErrorCircleReachesIt() {
        Watch watch = watch(null, null, 0.0, 0.0, 5.0);

        assertThat(watch.matches(event(357.0, 0.0, null))).isTrue();
        assertThat(watch.matches(event(8.0, 0.0, 1.0))).isFalse();
        assertThat(watch.matches(event(8.0, 0.0, 3.5))).isTrue();
    }

    @Test
    void regionIgnoresEventsWithoutPosition() {
        assertThat(watch(null, null, 0.0, 0.0, 180.0).matches(event(null, null, null))).isFalse();
    }

    private static Watch watch(String mission, Messenger messenger, Double ra, Double dec, Double radius) {
        return new Watch(UUID.randomUUID(), "watch", mission, messenger, ra, dec, radius);
    }

    private static SkyEvent event(Double ra, Double dec, Double errorRadius) {
        return new SkyEvent(
                UUID.randomUUID(), "IceCube", "1", null, null, Messenger.NEUTRINO, EventStatus.ACTIVE, false,
                false, null, Instant.EPOCH, Instant.EPOCH, ra, dec, errorRadius, null, null, 1);
    }
}
