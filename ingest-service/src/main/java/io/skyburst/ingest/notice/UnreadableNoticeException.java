package io.skyburst.ingest.notice;

/** The payload does not contain what is needed to identify an event. Retrying cannot help. */
public class UnreadableNoticeException extends RuntimeException {

    public UnreadableNoticeException(String message) {
        super(message);
    }

    public UnreadableNoticeException(String message, Throwable cause) {
        super(message, cause);
    }
}
