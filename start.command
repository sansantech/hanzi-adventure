#!/bin/bash
set -e
cd "$(dirname "$0")"
(sleep 1; open "http://127.0.0.1:8000") &
exec python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
