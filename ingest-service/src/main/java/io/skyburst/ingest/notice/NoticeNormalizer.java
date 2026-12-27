package io.skyburst.ingest.notice;

import io.skyburst.contract.NormalizedNotice;
import java.util.List;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
public class NoticeNormalizer {

    private final JsonMapper json;
    private final VoEventFormat voEvent;
    private final List<NoticeFormat> formats;

    public NoticeNormalizer(JsonMapper json) {
        this.json = json;
        this.voEvent = new VoEventFormat(json);
        this.formats = List.of(new GcnNoticeFormat(), new GravitationalWaveFormat());
    }

    /** @throws UnreadableNoticeException when the message cannot be turned into a notice */
    public NormalizedNotice normalize(RawNotice raw) {
        if (voEvent.supports(raw.topic())) {
            return voEvent.read(raw);
        }
        JsonNode root = parse(raw.payload());
        return formats.stream()
                .filter(format -> format.supports(raw.topic()))
                .findFirst()
                .orElseThrow(() -> new UnreadableNoticeException("No format for topic " + raw.topic()))
                .read(raw, root);
    }

    private JsonNode parse(String payload) {
        if (payload == null) {
            throw new UnreadableNoticeException("Empty message");
        }
        JsonNode root;
        try {
            root = json.readTree(payload);
        } catch (JacksonException e) {
            throw new UnreadableNoticeException("Not valid JSON", e);
        }
        if (!root.isObject()) {
            throw new UnreadableNoticeException("Expected a JSON object");
        }
        return root;
    }
}
