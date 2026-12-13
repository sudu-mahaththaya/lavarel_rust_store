#!/bin/sh
set -e

# Hosts like Render/Koyeb inject $PORT; the framework reads SERVER_PORT.
export SERVER_HOST=0.0.0.0
export SERVER_PORT="${PORT:-8000}"

# First boot on an empty database: migrate and seed the demo catalogue.
# Later boots (and redeploys on persistent storage): migrate only.
if [ ! -f storage/app/database.sqlite ]; then
    ./kdx_store migrate:fresh --seed --force
else
    ./kdx_store migrate --force
fi

exec ./kdx_store
