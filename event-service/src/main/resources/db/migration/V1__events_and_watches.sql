-- Current state of each event, derived from its revisions.
CREATE TABLE sky_event (
    id               uuid PRIMARY KEY,
    event_key        text        NOT NULL UNIQUE,
    mission          text        NOT NULL,
    external_id      text        NOT NULL,
    name             text,
    instrument       text,
    messenger        text        NOT NULL,
    status           text        NOT NULL,
    test             boolean     NOT NULL,
    simulated        boolean     NOT NULL,
    classification   text,
    trigger_time     timestamptz NOT NULL,
    last_alert_time  timestamptz NOT NULL,
    ra               double precision CHECK (ra BETWEEN 0 AND 360),
    dec              double precision CHECK (dec BETWEEN -90 AND 90),
    error_radius     double precision CHECK (error_radius >= 0),
    containment      double precision,
    false_alarm_rate double precision,
    revision_count   integer     NOT NULL,
    CHECK ((ra IS NULL) = (dec IS NULL))
);

-- The event list is read newest first and paged by (trigger_time, id).
CREATE INDEX sky_event_newest ON sky_event (trigger_time DESC, id DESC);

-- Every distinct notice, never updated.
CREATE TABLE event_revision (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_id     uuid        NOT NULL REFERENCES sky_event (id),
    payload_hash text        NOT NULL,
    notice       jsonb       NOT NULL,
    raw_payload  json        NOT NULL, -- json keeps the original wording, jsonb would reorder it
    stored_at    timestamptz NOT NULL DEFAULT now(),
    -- Kafka may deliver a notice more than once. This constraint makes the second delivery harmless.
    UNIQUE (event_id, payload_hash)
);

CREATE TABLE watch (
    id         uuid PRIMARY KEY,
    owner      uuid        NOT NULL,
    name       text        NOT NULL,
    mission    text,
    messenger  text,
    ra         double precision,
    dec        double precision,
    radius     double precision,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (num_nulls(ra, dec, radius) IN (0, 3))
);

CREATE INDEX watch_owner ON watch (owner);

CREATE TABLE notification (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    watch_id    uuid        NOT NULL REFERENCES watch (id) ON DELETE CASCADE,
    event_id    uuid        NOT NULL REFERENCES sky_event (id),
    revision_id bigint      NOT NULL REFERENCES event_revision (id),
    created_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (watch_id, revision_id)
);

CREATE INDEX notification_event ON notification (event_id, watch_id);
