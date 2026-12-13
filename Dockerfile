# syntax=docker/dockerfile:1

# --- Frontend assets -------------------------------------------------------
FROM node:22-bookworm-slim AS assets
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# --- Rust binary (release) -------------------------------------------------
FROM rust:1-bookworm AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY src ./src
COPY database ./database
COPY resources/views ./resources/views
RUN cargo build --release

# --- Runtime ---------------------------------------------------------------
FROM debian:bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY --from=build /app/target/release/kdx_store ./kdx_store
COPY --from=assets /app/public ./public
COPY resources/views ./resources/views
COPY entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh \
    && mkdir -p storage/app/receipts storage/app/private storage/logs

ENV APP_ENV=production \
    APP_DEBUG=false \
    SERVER_HOST=0.0.0.0 \
    DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc \
    SESSION_DRIVER=database \
    CACHE_STORE=database \
    QUEUE_CONNECTION=sync

EXPOSE 8000
ENTRYPOINT ["./entrypoint.sh"]
