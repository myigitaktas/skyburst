# Architecture

## Following one notice

1. `ingest-service` reads a notice from GCN and translates it. Missions disagree about details: identifiers can be text,
   numbers or lists, times may lack a zone, and uncertainty can be a radius, an ellipse or a rectangle. That variety ends
   here. Fermi and SVOM still use VOEvent, an older XML format, which is kept inside a JSON object.
2. It publishes the result to `skyburst.notices` and commits its position at NASA only after the broker confirmed.
3. `event-service` stores the notice, recalculates the event and creates notifications in one database transaction.
4. After the commit it raises the cache version and announces the event's id through Redis.
5. Every instance passes the announcement to its browsers, which fetch what they need.

## Decisions

**Repeated messages are expected.** Both services can process a message again after a crash. A unique constraint on event
and payload hash turns the second time into a no-op. This is simpler than Kafka transactions, which would not cover
PostgreSQL anyway.

**Events are recalculated from all their notices.** Notices are partial and can arrive late or out of order. Merging each
one into the previous state would make the result depend on arrival order. An event rarely has more than twenty notices, so
recalculating is cheap.

**One event, one partition.** The mission and its identifier form the message key, so notices of an event are processed in
order while different events run in parallel. A row lock covers the moment when partitions move between instances.

**Failures are sorted by whether waiting helps.** When a database or broker is unavailable, processing retries until it is
back. A message that can never be processed goes to a separate topic, so it neither blocks the others nor disappears.

**Redis holds nothing that matters.** Without it, lists come straight from PostgreSQL and browsers refresh once a minute.
Notifications and their cooldown are in PostgreSQL, because they must be saved together with the notice.

**Browsers are told that something changed, not what.** Announcements stay tiny, and a missed one is repaired by the next
refresh. Server-sent events are enough, because browsers never send anything back on that channel.

**The replay uses the real path.** Scenarios are published to local topics with the names used by GCN and are read by the
same consumer, so running the demo exercises everything except NASA's login.

**Real and simulated events are never mixed.** An installation listens to GCN or plays the simulation. Events of the other
kind stay in the database after switching, but are left out of every list.

**Silence is explained.** Hours without a notice are normal. `ingest-service` therefore also listens to the heartbeat that
GCN sends every second and passes on a sign of life once a minute. The page can then tell a quiet sky from a broken
connection.

**The star simulator needs no server.** It calculates a whole life in advance, in a few milliseconds, whenever the visitor
changes the star or a planet. Playing and jumping only choose a moment from that result. The formulas are kept apart from the
page in `physics.ts`, `starLife.ts` and `simulate.ts`, and tests compare them with the real Solar System.

**The demo answers its own requests.** It is the same website without a server. `demo/answer.ts` answers the requests of the
page from a saved copy of real events, so the other pages do not know the difference. A running Skyburst stores a newer copy in a
GitHub release about once an hour, and a small function passes it on. If that fails, the copy inside the build is shown.

**News are collected by the server.** `event-service` reads the feeds of NASA and ESO once an hour and stores the articles. Visitors
get them even while a feed is down, and the publishers do not see who reads them. In the demo a small function does this job.

**Articles and replays are code.** The encyclopedia and the famous events are typed files in the frontend, not database
entries, because they change only together with the site. The texts cite their sources, and tests fail when a cited source is
missing or a listed one is never cited.

**One map for every page.** The live sky, the guide and the replays draw with the same `SkyMap`, so an explanation always looks
like the thing it explains.

**No Kubernetes, no NoSQL.** GCN sends a few hundred notices a day. Two services and one relational database handle that with a lot of
room.

## Code structure

Both services are organised by feature. Inside a feature, controllers translate HTTP, services hold the rules and
repositories contain the SQL. `ArchitectureTest` fails the build when a controller skips the service layer, when business
code depends on web classes, or when features depend on each other in a circle.

The frontend has one folder per page: `live`, `guide`, `famous`, `news`, `stars` and `encyclopedia`. Shared parts such as the map
(`sky`), the event details (`events`) and the sources (`citations`) have their own folders.

## Security

- Input is validated at the edge, SQL is always parameterised, and React escapes everything that comes from a notice.
- The web server sets a content security policy, limits requests, new watches and streams per address and rejects large bodies. It
  forwards `/api` only, so metrics and API documentation are not reachable through it.
- Notices in XML are read with document types switched off, so they cannot make the parser open files or addresses.
- News feeds are untrusted input: document types are refused, markup is removed, only https links are kept, and time and
  size are limited. Visitors' browsers never contact the feeds themselves.
- Containers run without root rights. Compose publishes ports on `127.0.0.1` only.
- GCN credentials come from the environment, are never logged and are used only by `ingest-service`, which has no public port.
- Watches need no account, so their number is limited per visitor and for the whole site.

[deployment.md](deployment.md) describes how to run Skyburst on a public server.

## What would change with more traffic

Watches are matched in memory for each notice. With many thousands of them, the position test should move into PostgreSQL
with a spatial index. The event tables would then also need a retention period.
