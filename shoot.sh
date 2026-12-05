#!/bin/sh
# Render the three screenshots from the game's own code with headless Chromium.
# Usage: sh shoot.sh [url-base] [out-dir]
set -e
BASE=${1:-http://127.0.0.1:8123}
OUT=${2:-screenshots}
mkdir -p "$OUT"
shot() { # name query
  chromium-browser --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --window-size=1120,880 \
    --virtual-time-budget=2500 --screenshot="$OUT/$1" "$BASE/index.html$2" >/dev/null 2>&1
}
shot 1-open.jpg  "?shot=start&seed=lockstep"
shot 2-play.jpg  "?shot=play&seed=lockstep"
shot 3-end.jpg   "?shot=end&seed=lockstep"
ls -la "$OUT"
