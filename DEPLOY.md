# Deploy KDX Store free (Render)

The app is containerised (`Dockerfile`) and has a Render Blueprint
(`render.yaml`). Render's free web service needs **no credit card** and gives
you an HTTPS URL like `https://kdx-store.onrender.com`.

## Steps (about 5 minutes)

1. Create a free account at [render.com](https://render.com) — sign up with
   GitHub (no card needed for the free plan).
2. Dashboard → **New +** → **Blueprint** → connect the repo
   `sudu-mahaththaya/lavarel_rust_store` → **Apply**.
   Render reads `render.yaml`, builds the `Dockerfile`, and deploys.
3. When prompted for secret env vars, paste:
   - `APP_KEY` — generate one with `./target/debug/kdx_store key:generate --show`
     (or use it from a release build). Never reuse your local dev key.
   - `SHOP_PHONE`, `SHOP_EMAIL`, `SHOP_HOURS`, `BANK_*` — your real business
     details (safe to leave blank for a first demo; placeholders from the app
     config are used).
4. Wait for the first deploy to finish (Rust release build — several minutes).
   The entrypoint runs migrations and seeds the demo catalogue on first boot.
5. Open `https://kdx-store.onrender.com`. Log in as the seeded admin
   (`admin@kdxstore.lk` / `password`) and **change the password immediately**,
   then update shop/bank details under Dashboard → Environment.

`APP_URL` in `render.yaml` must match the public URL exactly — if you rename
the service, update `APP_URL` too, or every page returns `400`.

## Free-plan limits to know

- **Spin-down:** after ~15 min idle the service sleeps; the next visit takes
  ~1 minute to wake. Normal for Render free.
- **Ephemeral database:** free services have no persistent disk, so the SQLite
  database (products/orders/users) resets whenever the service restarts or
  redeploys, and the entrypoint re-seeds the demo catalogue. Fine for a demo /
  portfolio; for real trading move `DATABASE_URL` to a persistent store —
  Render Postgres (paid), a persistent disk (paid), or the Oracle VM below.
- **750 free hours/month** per service.

## Alternative: truly-free permanent host (Oracle Cloud Always Free)

Create an **Always Free** ARM VM (2 OCPU / 12 GB) in Oracle Cloud, install
Docker, clone this repo, set the env vars in a `.env` file, and run
`docker compose` / `docker build` + `docker run` with the `Dockerfile` behind
Caddy for automatic HTTPS. The VM never sleeps and its disk persists, so the
SQLite database survives — but you manage updates and backups yourself.

## Production env vars (any host)

| Variable | Value |
| --- | --- |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | `base64:...` (generated, unique per environment) |
| `APP_URL` | your public `https://...` URL (must match exactly) |
| `DATABASE_URL` | `sqlite://storage/app/database.sqlite?mode=rwc` (or Postgres) |
| `SESSION_DRIVER` / `CACHE_STORE` | `database` |
| `QUEUE_CONNECTION` | `sync` (no worker needed at this scale) |
| `SERVER_HOST` / `SERVER_PORT` | set by the entrypoint from `$PORT` |
| `SHOP_PHONE`, `SHOP_EMAIL`, `SHOP_HOURS`, `BANK_*`, `BUSINESS_REG_NO` | real business details |

Health check endpoint: `GET /up` (used by `render.yaml`).
