package io.skyburst.ingest.notice;

import io.skyburst.contract.NormalizedNotice;
import tools.jackson.databind.JsonNode;

/** Translates one upstream message format into the shared contract. */
interface NoticeFormat {

    boolean supports(String topic);

    NormalizedNotice read(RawNotice raw, JsonNode json);
}
