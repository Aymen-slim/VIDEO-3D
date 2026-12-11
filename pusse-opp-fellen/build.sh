#!/bin/sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-C:/Users/aymen/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "Set LIB to lemo-opuscar root"; exit 1; }
cd "$LIB"
python "$HERE/gen_voice.py"
node core/render/events.mjs "$HERE"
node core/render/readcheck.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --workers 3 --out "$HERE/out/video.mp4"
python "$HERE/mix.py"
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/pusse-opp-fellen.mp4" 24 1
