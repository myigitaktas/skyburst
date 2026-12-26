package io.skyburst.events.event;

import io.skyburst.contract.Messenger;

/** Null fields do not filter. */
record EventQuery(Messenger messenger, String mission, boolean includeTests, int limit, Cursor after) {
}
