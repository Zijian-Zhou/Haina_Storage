#!/bin/sh
set -e

python manage.py migrate --noinput

# Register storage nodes (comma-separated host:port list) in strosys_nodes.
if [ -n "${HNS_NODES:-}" ]; then
    python manage.py register_nodes $(echo "$HNS_NODES" | tr ',' ' ')
fi

python -c "from strosys import sm3; print('SM3 backend:', sm3.BACKEND)"

exec "$@"
