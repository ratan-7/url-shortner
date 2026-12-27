# URL Shortener

[Try the app](https://url-shortner-henna-xi.vercel.app/) · [API health](https://url-shortner-6qks.onrender.com/health)

Create short links, manage them from a dashboard and see which links get clicked. Guests can access analytics with a private management token. Registered users can choose custom aliases and activate or deactivate their links.

The redirect handler waits for an outbox write before sending the browser to its destination. A background worker updates analytics later. This keeps queue retries off the redirect path and gives each click a stable ID for deduplication.

| Layer         | Tools                                                   |
| ------------- | ------------------------------------------------------- |
| Web           | React, Vite, React Router, Tailwind CSS, Axios          |
| API           | Node.js, Express, Mongoose, JWT cookies, Google sign-in |
| Data and jobs | MongoDB Atlas, Redis-compatible storage, BullMQ         |
| Hosting       | Vercel frontend and Render web service                  |

[Run with Docker Compose](docs/DOCKER.md) · [Run with Node.js](#run-locally)

## Local performance

**Analytics caught up with 30 redirects in about 9 seconds after batching, down from 52 seconds.** Three publishers polled every five seconds. Increasing each publisher from one claim to up to ten concurrent claims per poll reduced observed catch-up time by 82.7%. Each configuration ran once and the observation interval changed from roughly two seconds to one. Sustained capacity remains unknown.

**Redirects.** All 20 requests returned HTTP 302. In ten paired trials, median response time fell from 90.74 ms with the cache key absent to 44.30 ms with it present. Repeats were faster in nine pairs. A 611.73 ms repeat raised the warm mean to 111.70 ms. The MongoDB outbox write still runs on every successful lookup.

**HTTP server.** The following k6 tests measured only `GET /health`. This route skips link lookup, redirect rate limiting and analytics writes. The numbers cannot predict redirect throughput or the capacity of the hosted demo.

| Run                         | Virtual users | Duration | Requests | Requests/s |      p95 |      p99 |
| --------------------------- | ------------: | -------: | -------: | ---------: | -------: | -------: |
| Paced baseline              |            10 |     30 s |      300 |       9.98 |  3.15 ms | 11.74 ms |
| One backend                 |            50 |     30 s |  224,701 |   7,485.74 |  9.19 ms | 12.88 ms |
| Three backends              |            50 |     30 s |  231,500 |   7,714.89 | 15.80 ms | 24.41 ms |
| Three backends under stress |     Up to 100 |    110 s |  802,288 |   7,293.51 | 22.09 ms | 32.44 ms |

All status checks passed. In the 50-user comparison, throughput rose 3.06% while p95 increased by 6.61 ms. The baseline includes a one-second sleep. The stress row averages the entire ramp. On 18 December 2026, k6, Nginx and Node.js shared a four-thread laptop with 6.9 GiB RAM. Repeated trials on separate load-generator hardware would help quantify variability.

[Benchmark methodology and reproduction](performance-tests/README.md) · [Functional requirements](docs/FUNCTIONAL_REQUIREMENTS.md) · [Original product plan](docs/PRD.md)

## Architecture

![Browser and Vercel routes into Express, with MongoDB outbox, Redis queue and analytics worker](docs/architecture.svg)

Express, the publisher and the worker run in one Node.js service. The outbox is a collection in the same MongoDB database. The queue and cache share a Redis-compatible instance.

## Following one click

1. Express checks a sliding-window rate limit. It looks up the short code in Redis and checks that the link is active and unexpired.
2. On a cache miss, a short-lived lock lets one request populate the cache. Other requests briefly retry the cache. If Redis is disconnected, the lookup falls back to MongoDB.
3. Express attempts to save an outbox event and returns a 302 redirect. The browser can follow the link while the worker processes the click.
4. Every five seconds the publisher claims up to ten events. A lease token prevents an old publisher from overwriting a newer owner's update. A heartbeat renews the lease every 20 seconds during slow publishing.
5. The worker upserts the click by unique event ID. A MongoDB transaction increments the link counter only when the event is first inserted.

| Failure                        | Behavior                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| Publisher cannot enqueue       | Retry after 5, 10, 20 and 40 seconds. The fifth failure requires manual retry.                   |
| Publisher stops during a claim | Another poll can reclaim the event after the 60-second lease expires if attempts remain.         |
| Worker fails a job             | BullMQ allows three attempts with 1- and 2-second retry delays.                                  |
| Redis is unavailable           | Redirect rate limiting allows requests through. Login and registration rate limiting return 503. |

**Delivery limits.** A redirect can succeed even if the outbox write fails. Published means the queue accepted the job. The deployed free Redis instance has persistence disabled, so a restart can lose queued jobs before processing. Deduplication protects the counter from repeated deliveries but cannot recover lost events.

## Data model

| Record      | Key fields and constraints                                                                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| URL         | Unique shortCode, originalUrl, ownerType, userId or managementTokenHash, isActive, expiresAt, clickCount                                      |
| ClickEvent  | Unique eventId, urlId, clickedAt, referer and userAgent. A compound index on urlId and descending clickedAt supports recent activity queries. |
| OutboxEvent | Unique eventId, payload, status, attempts, leaseToken, processingAt and nextAttemptAt. An index on status and createdAt supports polling.     |

A successful publish moves an event from pending to processing to published. A failed attempt releases the lease. A manual retry resets a failed event to pending with zero attempts.

## API quick reference

Use the frontend origin for browser API calls and the backend origin for short links. For writes under /api/v1, the Origin header must match FRONTEND_URL exactly. Signed-in requests carry an HTTP-only cookie.

| Method | Path                       | Purpose                                                                  |
| ------ | -------------------------- | ------------------------------------------------------------------------ |
| POST   | /api/v1/auth/register      | Register with name, email and password                                   |
| POST   | /api/v1/auth/login         | Sign in with email and password                                          |
| GET    | /api/v1/auth/session       | Check the current session                                                |
| POST   | /api/v1/urls               | Shorten originalUrl, optionally with a customAlias for a registered user |
| GET    | /api/v1/urls/my-urls       | List the signed-in user's links                                          |
| GET    | /api/v1/urls/:urlId        | Fetch an owned link                                                      |
| PATCH  | /api/v1/urls/:urlId/status | Set isActive to true or false                                            |
| DELETE | /api/v1/urls/:urlId        | Delete an owned link                                                     |
| DELETE | /api/v1/urls/guest/:urlId  | Delete a guest link using X-Management-Token                             |
| GET    | /:shortCode                | Redirect to an active, unexpired destination                             |

Example guest request against the local API

```bash
curl -i http://localhost:8000/api/v1/urls \
  -H 'Origin: http://localhost:5173' \
  -H 'Content-Type: application/json' \
  -d '{"originalUrl":"https://example.com/guide"}'
```

Expect HTTP 201. Keep the returned guest management token private.

## Rate limiting and cache ownership

A Redis Lua script combines the current window count with a weighted fraction of the previous window. The configured thresholds per IP key are 100 redirects per minute, 10 login attempts per minute and 5 registrations per 15 minutes. Requests over the threshold receive HTTP 429.

### Trusted client IP forwarding

The production frontend runs on Vercel and forwards API requests
to the Express backend hosted on Render.

Authentication rate limiting uses signed client IP metadata
to distinguish requests from different networks behind the proxy.

- Vercel middleware resolves the client IP address.
- HMAC-SHA256 signs the HTTP method, request path, IP and timestamp.
- The backend verifies the signature using a shared server-side secret.
- Requests outside the 30-second timestamp tolerance are rejected.
- Missing or invalid signatures return HTTP 403 on protected
  authentication routes.

Login and Google authentication share a rate limit of 10 requests
per minute. Registration allows 5 requests per 15 minutes per IP.

Production verification confirmed that requests from two independent
networks produced different verified IP identifiers within the same
rate-limiting window.

Direct short URL redirects continue to use Express IP resolution.

The timestamp tolerance limits signature lifetime. Replay within
that interval is still possible.

Cached URLs live for up to 300 seconds, capped by the remaining link lifetime. A five-second lock protects cache fills. The release script compares the owner's token before deleting the lock, so an expired owner cannot release a newer lock.

## Run locally

### Docker Compose

Follow the [Docker setup guide](docs/DOCKER.md) to configure local secrets once. If the root `.env` already points to `backend/.env.docker`, start from the repository root with the following command.

```bash
docker compose up --build -d
```

Open [the app](http://localhost:5173). Nginx serves React and forwards API requests. Short links open on port 9001. The guide covers fresh volumes, existing data, authentication and recovery checks.

### Node.js development

Use Node.js with npm, MongoDB configured as a replica set for transactions, and Redis. Run these commands from the repository root in a fresh clone.

```bash
git clone https://github.com/ratan-7/url-shortner.git
cd url-shortner
npm --prefix backend ci
npm --prefix frontend ci
cp -n backend/.env.example backend/.env
cp -n frontend/.env.example frontend/.env
```

Edit the local environment files before starting. Use a separate development database and generate a private JWT secret with `openssl rand -hex 32`. Keep credentials out of Git and all Vite variables.

| File          | Variable       | Local value                      |
| ------------- | -------------- | -------------------------------- |
| backend/.env  | NODE_ENV       | development                      |
| backend/.env  | PORT           | 8000                             |
| backend/.env  | MONGODB_URI    | Your development replica set URI |
| backend/.env  | JWT_SECRET     | Generated secret                 |
| backend/.env  | JWT_EXPIRES_IN | 7d                               |
| backend/.env  | REDIS_URL      | redis://127.0.0.1:6379           |
| backend/.env  | BASE_URL       | http://localhost:8000            |
| backend/.env  | FRONTEND_URL   | http://localhost:5173            |
| frontend/.env | VITE_API_URL   | http://localhost:8000/api/v1     |
| frontend/.env | VITE_BASE_URL  | http://localhost:8000            |

For Google sign-in, use the same OAuth web client ID for backend `GOOGLE_CLIENT_ID` and frontend `VITE_GOOGLE_CLIENT_ID`. Register the frontend origin in Google Cloud.

Start each process in a separate terminal from the repository root.

```bash
npm --prefix backend run dev
```

```bash
npm --prefix frontend run dev
```

Open http://localhost:5173 and create a link. Visit the short link once, then check analytics after the next publishing cycle.

## Checks

Backend tests require isolated services. Copy `backend/.env.test.example` to `backend/.env.test` and fill in test-only values. The setup guard expects a single-node MongoDB replica set named rs0 on port 27018 and Redis on 6380.

```bash
npm --prefix backend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

### Automated test coverage

The latest backend test run passed all 64 tests.

| Module                              |  Tests |
| ----------------------------------- | -----: |
| Analytics                           |      2 |
| Outbox reliability                  |     23 |
| Redis caching and distributed locks |     21 |
| Rate limiting                       |      6 |
| Proxy signature verification        |     12 |
| **Total**                           | **64** |

Run individual test groups from the repository root.

```bash
npm --prefix backend run test:analytics
npm --prefix backend run test:outbox
npm --prefix backend run test:redis
npm --prefix backend run test:security
```

The tests cover concurrent requests, duplicate event processing,
retry exhaustion, lease recovery, cache expiration, lock ownership,
IP isolation, signature integrity and timestamp validation.

These counts represent test runner results. Code coverage has
not been measured.

## Deployment

### Proxy authentication configuration

Configure the same `PROXY_SECRET` environment variable on both
Vercel and Render for production authentication requests.
Generate a secret locally using:

```bash
openssl rand -hex 32
```

Store the secret in the hosting provider's environment settings.
Never commit it to version control or expose it through a
`VITE_` environment variable.

Vercel serves the frontend and proxies /api requests to Render. Set VITE_API_URL to /api/v1 and VITE_BASE_URL to the public Render origin. On Render, set NODE_ENV to production, BASE_URL to the public backend origin and FRONTEND_URL to the exact Vercel origin without a trailing slash. Supply the remaining backend variables through the hosting dashboard.

| Endpoint           | What it reports                                       |
| ------------------ | ----------------------------------------------------- |
| GET /health        | HTTP process uptime                                   |
| GET /health/ready  | MongoDB connection state                              |
| GET /health/worker | Worker running flag, latest completion and last error |

The free web service can sleep when idle. The first request may exceed the frontend timeout. Check a real redirect and its analytics entry when verifying end-to-end delivery.

## Next steps

- Verify client IP attribution for direct short URL redirects.
- Add continuous integration for backend tests, frontend checks and a fresh Compose startup.
- Repeat the scaling trials and measure sustained redirect throughput separately from health checks.
