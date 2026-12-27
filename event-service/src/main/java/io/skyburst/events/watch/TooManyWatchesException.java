package io.skyburst.events.watch;

class TooManyWatchesException extends RuntimeException {

    TooManyWatchesException(String message) {
        super(message);
    }
}
