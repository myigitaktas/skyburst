# Skyburst

Stars explode, neutron stars collide, and within seconds observatories tell each other where to look. NASA distributes these
alerts through the [General Coordinates Network](https://gcn.nasa.gov) (GCN). Skyburst listens to them, follows each
event as its position gets refined, and shows everything on a live map of the sky.

**[Open the demo](https://skyburst-eta.vercel.app)**, which shows real events that were saved from a running Skyburst.

![The live sky with real events of one month, the event list and the details of a gamma-ray burst](docs/screenshots/live-sky.png)

You can

- see gamma-ray bursts, high-energy neutrinos, gravitational waves and fast radio bursts as they are reported,
- follow how an event was refined or withdrawn, down to the original notices,
- find events of other observatories that agree in time and position,
- watch a region of the sky and get notified when something happens there,
- learn to read the map in a guide that points at each of its parts,
- replay famous discoveries step by step, with the published times and positions,
- build a star with planets and watch which of them survive its life,
- read about each kind of event, and about the stars behind them, in an encyclopedia with sources,
- follow recent discoveries in the news of NASA and ESO.

| | |
| --- | --- |
| ![A red giant with its planets and a list of what happens to them](docs/screenshots/star-simulator.png) | ![The collision of two neutron stars, replayed step by step on the map](docs/screenshots/famous-events.png) |
| **Star simulator:** give a star a mass and up to five planets, and follow them through its whole life | **Famous events:** five discoveries, replayed with the published times and positions |
| ![Articles about kinds of events and about stars](docs/screenshots/encyclopedia.jpg) | ![Arrows that explain the parts of the map](docs/screenshots/guide.png) |
| **Encyclopedia:** eleven articles, each in a short and a detailed version | **What am I looking at?** A guide to the map |

## Run it

You need Docker.

```sh
docker compose up --build
```

Open <http://localhost:3000>. A simulated run starts immediately and repeats every few minutes: a gamma-ray burst seen by
three spacecraft, a neutrino track, an X-ray transient that is withdrawn, a radio burst, a neutron star merger and a
galactic supernova. Simulated events are invented and marked as such.

For **real notices**, copy `.env.example` to `.env`, add your free GCN credentials and start again. Credentials stay on
your machine. Simulated events disappear from the page as soon as real notices are switched on. Expect a few events a
day, often with hours between them.

To put it on the internet, follow [docs/deployment.md](docs/deployment.md). It describes a server with live notices and a free
demo that shows saved ones.

Metrics are optional: `docker compose --profile monitoring up --build` adds Grafana at <http://localhost:3001>.

## How it works

```mermaid
flowchart LR
  GCN[NASA GCN<br>Kafka] --> ingest[ingest-service]
  replay[Simulated<br>scenarios] --> ingest
  ingest -->|skyburst.notices| events[event-service]
  ingest -->|unreadable| rejected[(rejected topic)]
  events --> pg[(PostgreSQL)]
  events <--> redis[(Redis)]
  feeds[NASA and ESO<br>news feeds] --> events
  events -->|REST, server-sent events| web[React sky map]
```

| Part | Job | Why this technology |
| --- | --- | --- |
| `ingest-service` | Translates the notices of a dozen missions into one format | GCN itself is a Kafka broker, so the source decides this one |
| Kafka topic | Separates receiving from processing | Notices are safe while the database or `event-service` is down, and history can be replayed after a bug fix |
| `event-service` | Builds events, finds related ones, notifies watchers, serves the API | Spring Boot covers Kafka, transactions and HTTP in one place |
| PostgreSQL | Stores every notice and the current state | Constraints make repeated deliveries harmless, `json` keeps each notice as it was sent |
| Redis | Tells all service instances about changes and shares the event list between them | A browser is usually connected to a different instance than the one that stored the notice |
| React | Draws the map | The page updates in many places when one event changes |

[docs/architecture.md](docs/architecture.md) explains the decisions and their limits.

## Develop

Java 21, Maven, Node 22 and Docker are needed.

```sh
docker compose up -d postgres kafka redis
mvn package
java -jar event-service/target/event-service-0.1.0-SNAPSHOT.jar
java -jar ingest-service/target/ingest-service-0.1.0-SNAPSHOT.jar   # in a second terminal
cd frontend && npm ci && npm run dev                                 # in a third
```

`mvn verify` runs the backend tests against real PostgreSQL, Kafka and Redis containers. `npm test` and `npm run lint`
check the frontend. API documentation is at <http://localhost:8080/swagger-ui.html>.

## Pictures and news

The pictures in the encyclopedia come from the [NASA Image and Video Library](https://images.nasa.gov) and are used
under NASA's [media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). They were cropped and scaled
down. Each one is credited on its page.

Headlines and summaries come from the public feeds of NASA and [ESO](https://www.eso.org). The texts of ESO are licensed
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Neither organisation endorses this project.

## Limits

- Regions are circles. Observatories publish detailed probability maps, which are not evaluated.
- Gravitational-wave events have no position here, because it exists only in such a map.
- "Possibly related" means compatible, not proven. The chance of a coincidence is not calculated.
- Visitors are told apart by a random identifier in their browser. There are no accounts.
- The star simulator gives simplified estimates. Its page explains the formulas and what they leave out.

Skyburst is an independent project and is not affiliated with NASA.
