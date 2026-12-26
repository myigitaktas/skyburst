package io.skyburst.events.event;

import java.util.List;

/** @param next cursor of the following page, or null on the last page */
record EventPage(List<SkyEvent> events, String next) {
}
