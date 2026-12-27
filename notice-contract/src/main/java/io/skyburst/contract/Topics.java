package io.skyburst.contract;

/** Kafka topics owned by this platform. */
public final class Topics {

    /** Normalized notices, keyed by event so that every revision of an event stays in order. */
    public static final String NOTICES = "skyburst.notices";

    /** Upstream messages that could not be understood, kept unchanged for inspection. */
    public static final String REJECTED = "skyburst.notices.rejected";

    /** Normalized notices that event-service could not process. */
    public static final String DEAD_LETTER = "skyburst.notices.dlt";

    /** Says, about once a minute, that the connection to the real source works. The value is the time of contact. */
    public static final String CONTACT = "skyburst.contact";

    private Topics() {
    }
}
