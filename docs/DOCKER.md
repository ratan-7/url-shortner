# Run URL Shortener with Docker Compose

[Project overview](../README.md) · [First setup](#first-setup) · [Verify](#verify) · [Troubleshooting](#troubleshooting)

Use Docker with Compose v2 or newer. The commands below use Bash on Linux, Git and OpenSSL. Start Docker Desktop or your Docker engine first. Reserve host ports 5173 and 9001. Node.js, MongoDB and Redis run inside containers.

## Existing checkout

If you already configured `backend/.env.docker`, **keep that file**. Replacing it with the example clears your secrets. Keep any local `compose.override.yaml` that connects existing volumes. From the repository root, check the configuration and start the stack.

```bash
docker compose config --quiet && docker compose up --build -d
docker compose ps -a
```

These commands assume the root `.env` points to `backend/.env.docker`. If you use a different root file, keep it and use the explicit alternative below.

## First setup

Clone once, then run the remaining commands inside the repository.

```bash
git clone https://github.com/ratan-7/url-shortner.git
cd url-shortner
docker info --format '{{.ServerVersion}}'
docker compose version
```

Create a private local file only if it does not exist. This example uses two independent random secrets and leaves Google sign-in optional. It assumes the empty secret fields in the supplied template.

```bash
(
  set -eu
  umask 077
  file=backend/.env.docker
  if [ -e "$file" ] || [ -L "$file" ]; then
    echo "Keeping existing $file"
  else
    jwt=$(openssl rand -hex 32)
    proxy=$(openssl rand -hex 32)
    set -C
    sed -e "s/^JWT_SECRET=$/JWT_SECRET=$jwt/" \
        -e "s/^PROXY_SECRET=$/PROXY_SECRET=$proxy/" \
        backend/.env.docker.example > "$file"
  fi
  if [ ! -e .env ] && [ ! -L .env ]; then
    ln -s backend/.env.docker .env
  fi
)
```

The backend reads its service-level env file. Compose also needs the values before it creates containers, to expand the Nginx runtime secret and Google build argument. The root symlink lets both read one source. Check the target with `readlink .env`. Shell variables can override interpolation. Check for stale exported values if authentication fails.

If the root file is unrelated or symlinks are unavailable, use this alternative for Compose commands, including logs and shutdown.

```bash
docker compose --env-file backend/.env.docker up --build -d
```

For Google sign-in, set `GOOGLE_CLIENT_ID` to your OAuth web client ID in the Docker env file. Register `http://localhost:5173` as an authorized JavaScript origin. Rebuild after changing it. Only the public client ID goes into the React build. Keep the JWT and proxy secrets out of Vite variables, commits and shared logs.

With the root symlink in place, use the commands in [Existing checkout](#existing-checkout).

## Verify

| Service | Expected state | What it checks |
| --- | --- | --- |
| mongo | healthy | MongoDB answers a ping |
| mongo-init | Exited (0) | The initializer found or created rs0 and observed a writable primary |
| redis | healthy | Redis answers PING |
| backend | healthy | Express reports a connected MongoDB client |
| frontend | healthy | Nginx answers its local health request |

```bash
docker compose logs mongo-init
docker compose exec frontend nginx -t
curl -fsS http://localhost:5173/health
curl -fsS http://localhost:5173/api/v1/auth/session
curl -fsS http://localhost:9001/health/ready
curl -fsS http://localhost:9001/health/worker
```

Open [the frontend](http://localhost:5173) and refresh /dashboard to check SPA routing. An anonymous session returns a null user. Create a guest link to https://example.com, visit it once and check analytics after the publisher runs. Keep the guest management token private. The worker running flag alone does not prove delivery.

### Authentication check

With Redis available, send the same empty login request through both paths.

```bash
for port in 5173 9001; do
  curl -sS -w '\\nHTTP %{http_code}\\n' \
    -H 'Origin: http://localhost:5173' \
    -H 'Content-Type: application/json' \
    -d '{}' "http://localhost:$port/api/v1/auth/login"
done
```

Expect 400 with the missing email and password message through Nginx. The unsigned direct request should return 403 with the verification message. The first response shows validation ran. Test a real browser login, refresh and logout separately.

## How the containers connect

Nginx serves the Vite build on container port 80 and forwards /api/ to backend:8000. Its njs module signs the method, normalized path, peer IP and timestamp for login, registration and Google POST requests. Docker Desktop may expose a gateway IP. Local signing tests do not establish per-user IP isolation in production.

The API, outbox publisher and BullMQ worker share one Node.js process. MongoDB stores URLs, clicks and outbox events. Redis handles caching, locks, counters and the queue. The services use mongo:27017 and redis:6379 inside the Compose network. The single-member replica set supports transactions without a standby.

## Storage and shutdown

```bash
docker compose stop
docker compose up -d
```

For container removal while keeping named data volumes, use `docker compose down`. Avoid volume deletion flags when preserving data. A stopped container is not an independent backup.

A fresh project creates mongo-data, mongo-config and redis-data volumes scoped to the Compose project. Earlier manual installations can keep the following **local-only** root compose.override.yaml if these exact volumes already exist.

```yaml
volumes:
  mongo-data:
    external: true
    name: url-shortener-mongo-data
  redis-data:
    external: true
    name: url-shortener-redis-data
```

Stop old database processes before reusing storage. Never start two database instances against one volume. A different project name alone cannot isolate fixed external volumes. For parallel tests use a separate checkout without the override, a unique project name, distinct host ports and matching frontend origin, API and short-link settings.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Docker socket unavailable | Start Docker Desktop and check docker context ls |
| Missing PROXY_SECRET | Check the symlink and the populated env file. Validate with docker compose config --quiet. Full config output can contain credentials. |
| Google button unavailable | Check the public client ID, rebuild the frontend and confirm the browser origin |
| Backend unhealthy | Check /health and /health/ready separately. MongoDB loss can leave HTTP alive while readiness returns 503. |
| Redis unavailable | Redirects can fall back to MongoDB. Authentication can return 503. Check the outbox and worker after recovery. |
| Nginx returns 502 after backend recreation | Confirm backend readiness, then reload Nginx with docker compose exec frontend nginx -s reload |
| Data looks missing | Check the active Docker context, project name and volume mounts before creating or deleting anything |

Local recovery tests observed a delayed click processed after Redis returned and a second click processed after MongoDB reconnected. These checks used a backend-only fresh stack. Repeat the full browser checks after adding the frontend.
