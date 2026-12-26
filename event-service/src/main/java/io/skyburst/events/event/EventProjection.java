package io.skyburst.events.event;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.NormalizedNotice;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Stream;

/**
 * Derives the state of an event from its notices.
 *
 * <p>Notices are partial: a retraction has no position and an update may carry only what changed. Notices can
 * also arrive late. Recomputing the state from the whole history gives the same answer in any arrival order,
 * which merging each notice into the previous state would not.
 */
final class EventProjection {

    private EventProjection() {
    }

    /** @param notices every notice of one event, in order of arrival */
    static SkyEvent project(UUID id, List<NormalizedNotice> notices) {
        List<NormalizedNotice> newestFirst = issueOrder(notices).reversed();
        NormalizedNotice latest = newestFirst.getFirst();
        NormalizedNotice position =
                newestFirst.stream().filter(notice -> notice.ra() != null).findFirst().orElse(null);

        return new SkyEvent(
                id,
                latest.mission(),
                latest.externalId(),
                latestKnown(newestFirst, NormalizedNotice::eventName),
                latestKnown(newestFirst, NormalizedNotice::instrument),
                latest.messenger(),
                latest.alertType() == AlertType.RETRACTION ? EventStatus.RETRACTED : EventStatus.ACTIVE,
                latest.test(),
                latest.simulated(),
                latestKnown(newestFirst, NormalizedNotice::classification),
                latest.triggerTime(),
                latest.alertTime(),
                // Taken together, because an error radius only describes the position it was issued with.
                position == null ? null : position.ra(),
                position == null ? null : position.dec(),
                position == null ? null : position.errorRadius(),
                position == null ? null : position.containment(),
                latestKnown(newestFirst, NormalizedNotice::falseAlarmRate),
                notices.size());
    }

    /**
     * Uses the mission's own numbering when every notice has it, because some missions stamp a retraction with
     * an earlier time than the update it withdraws. The sort is stable, so arrival order breaks ties.
     */
    private static List<NormalizedNotice> issueOrder(List<NormalizedNotice> notices) {
        Comparator<NormalizedNotice> byTime = Comparator.comparing(NormalizedNotice::alertTime);
        boolean numbered = notices.stream().allMatch(notice -> notice.recordNumber() != null);
        Comparator<NormalizedNotice> order = numbered
                ? Comparator.comparing(NormalizedNotice::recordNumber).thenComparing(byTime)
                : byTime;
        return notices.stream().sorted(order).toList();
    }

    private static <T> T latestKnown(List<NormalizedNotice> newestFirst, Function<NormalizedNotice, T> field) {
        Stream<T> values = newestFirst.stream().map(field);
        return values.filter(Objects::nonNull).findFirst().orElse(null);
    }
}
