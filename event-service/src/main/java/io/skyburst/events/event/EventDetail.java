package io.skyburst.events.event;

import io.skyburst.contract.AlertType;
import io.skyburst.contract.NormalizedNotice;
import java.time.Instant;
import java.util.List;

record EventDetail(SkyEvent event, List<RevisionView> revisions, List<RelatedEvent> related) {

    record RevisionView(
            long id,
            AlertType alertType,
            Integer recordNumber,
            Instant alertTime,
            Instant storedAt,
            Double ra,
            Double dec,
            Double errorRadius,
            String classification) {

        static RevisionView of(Revision revision) {
            NormalizedNotice notice = revision.notice();
            return new RevisionView(
                    revision.id(),
                    notice.alertType(),
                    notice.recordNumber(),
                    notice.alertTime(),
                    revision.storedAt(),
                    notice.ra(),
                    notice.dec(),
                    notice.errorRadius(),
                    notice.classification());
        }
    }
}
