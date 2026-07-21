# Node, Express and PostgreSQL with Docker Compose

## Overview

A small example of running a Node + Express + PostgreSQL API with Docker Compose:
one command brings up Postgres (seeded from `db/init.sql`) and the API, wired
together on the same network. Meant for learning: clone, run, read.

## Requirements

- Docker + Docker Compose
- (Local dev only) Node 16+ and a local PostgreSQL

## Quick start (Docker Compose)

Create your env file from the sample:

```shell
cp .env.example .env
```

Bring everything up:

```shell
docker compose up --build
```

Compose reads `.env` for the values it substitutes (database name, user,
password, ports). The API waits for Postgres to be healthy, then starts on the
`PORT` from `.env` (default 3000).

Tear it down (add `-v` to also drop the database volume):

```shell
docker compose down
```

## Endpoints

### GET /

Returns a welcome message.

### GET /api/users

Returns the seeded users. Supports `?limit` and `?offset` (default 40 / 0; a
non-numeric value falls back to the default).

```shell
curl "http://127.0.0.1:3000/api/users?limit=2"
```

```json
{
  "data": [
    { "id": 1, "name": "Ada Lovelace", "email": "ada@example.com" },
    { "id": 2, "name": "Alan Turing", "email": "alan@example.com" }
  ]
}
```

## Local development (without Docker)

Point `.env` at a PostgreSQL you run yourself (set `POSTGRES_HOST=localhost`),
apply `db/init.sql` to it, then:

```shell
npm install
npm run dev
```

## Notes

- The database is reachable from the API by the compose service name `db`;
  `docker-compose.yml` sets `POSTGRES_HOST=db` for the app.
- `db/init.sql` runs only the first time the `db-data` volume is created. Run
  `docker compose down -v` to reset and re-seed.
