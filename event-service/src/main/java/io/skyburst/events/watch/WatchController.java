package io.skyburst.events.watch;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Watches belong to a random identifier that the browser creates and keeps. That separates visitors without
 * asking them for an account, but anyone who knows the identifier can use it.
 */
@RestController
@RequestMapping("/api")
class WatchController {

    static final String OWNER_HEADER = "X-Watcher-Id";

    private final WatchService watches;

    WatchController(WatchService watches) {
        this.watches = watches;
    }

    @GetMapping("/watches")
    List<Watch> list(@RequestHeader(OWNER_HEADER) UUID owner) {
        return watches.findByOwner(owner);
    }

    @PostMapping("/watches")
    @ResponseStatus(HttpStatus.CREATED)
    Watch add(@RequestHeader(OWNER_HEADER) UUID owner, @Valid @RequestBody WatchRequest request) {
        return watches.add(owner, request);
    }

    @DeleteMapping("/watches/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@RequestHeader(OWNER_HEADER) UUID owner, @PathVariable UUID id) {
        if (!watches.remove(owner, id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/notifications")
    List<Notification> notifications(@RequestHeader(OWNER_HEADER) UUID owner) {
        return watches.findNotifications(owner);
    }

    @ExceptionHandler
    ProblemDetail tooManyWatches(TooManyWatchesException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
}
