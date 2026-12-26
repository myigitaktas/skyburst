package io.skyburst.events.watch;

class TooManyWatchesException extends RuntimeException {

    TooManyWatchesException(int limit) {
        super("At most " + limit + " watches are allowed");
    }
}
