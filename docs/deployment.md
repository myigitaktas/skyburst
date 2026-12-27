# Publishing Skyburst

There are two ways: a free demo with saved events, or a server that follows the notices live.

## Free demo

The demo is the website without Java, Kafka or a database. It shows real events that were saved from a running Skyburst and
says when that was. Watches and notifications need the server and are left out. The news stay current:
`frontend/api/news.mjs`, a small function on Vercel, fetches the feeds of NASA and ESO about once an hour. No credentials are
involved.

Import the repository at [Vercel](https://vercel.com), set the root directory to `frontend` and deploy it.
`frontend/vercel.json` contains all other settings. Every push to `main` then updates the demo.

### Send newer events to the demo

A Skyburst that runs with real notices can update the demo every hour. NASA asks not to connect for a short time again and
again, so the events come from an instance that stays connected while it runs. `demo-publisher` stores a copy of the last month in
a GitHub release, and `frontend/api/snapshot.mjs` passes it on to visitors. While that computer is off, the demo keeps the last
copy and says when it was made.

Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) that can access only this repository, with
the permission *Contents: Read and write*. Add it to `.env` and start Skyburst again:

```
COMPOSE_PROFILES=demo
DEMO_GITHUB_TOKEN=
```

The copy built into the demo is shown when the release cannot be reached. This command replaces it:

```sh
docker run --rm --network skyburst_default -v ./frontend:/frontend node:22-alpine \
  node /frontend/scripts/save-snapshot.mjs http://frontend:8080
```

## Public server

`compose.production.yaml` turns the local setup into a public one. [Caddy](https://caddyserver.com) receives visitors, obtains
the certificate for https and passes requests on to the web server. No other part can be reached from outside.

You need a server with 4 GB of memory running a current Debian or Ubuntu, and a domain. Skyburst itself uses about 1.5 GB;
building it needs the rest.

### Prepare the server

1. Sign in with an SSH key, then switch off password login: `PasswordAuthentication no` in `/etc/ssh/sshd_config.d/`.
2. Turn on automatic security updates: `apt install unattended-upgrades`.
3. Allow only ports 22, 80 and 443 in the firewall of the hosting provider. Docker bypasses `ufw`, so a firewall on the server
   alone is not enough.
4. Install [Docker Engine](https://docs.docker.com/engine/install/).
5. Let the domain point to the server: an `A` record, and an `AAAA` record if it has an IPv6 address.

### Start

Clone the repository, copy `.env.example` to `.env`, fill it in and add:

```sh
COMPOSE_FILE=compose.yaml:compose.production.yaml
SITE_DOMAIN=skyburst.example.org
DATABASE_PASSWORD=   # the output of: openssl rand -hex 32
```

`SKYBURST_SOURCE_GROUP_ID` must differ from the one on your own computer. Otherwise NASA gives each notice to only one of the
two. The password is stored when the database is created, so set it before the first start.

```sh
chmod 600 .env
docker compose up --build --detach --wait
```

### Look after it

| Task | Command |
| --- | --- |
| Update Skyburst and its images | `git pull && docker compose build --pull && docker compose pull --ignore-buildable && docker compose up -d --wait` |
| See whether everything runs | `docker compose ps` |
| Read the log | `docker compose logs --tail 100 ingest-service` |
| Back up the database | `docker compose exec -T postgres pg_dump -U skyburst skyburst \| gzip > skyburst.sql.gz` |

Update at least once a month, because the images receive security fixes. GCN credentials that are not used for 30 days expire.
