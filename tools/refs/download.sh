#!/bin/bash
# Usage: tools/refs/download.sh <out_dir> <url> [<url> ...]
# Downloads reference reels (TikTok / Instagram / YouTube) with yt-dlp into <out_dir> as r01.mp4, r02.mp4 ...
# plus .info.json (views, likes, caption). Keep reference videos OUT of the repo (other creators' content).
# Instagram rate-limits anonymous downloads: if one fails, wait a minute and rerun for that URL.
set -e; out=$1; shift; mkdir -p "$out"
YT=${YTDLP:-yt-dlp}; command -v "$YT" >/dev/null || { python3 -m pip install -q -U yt-dlp && YT=yt-dlp; }
i=$(ls "$out"/r*.mp4 2>/dev/null | wc -l)
for u in "$@"; do i=$((i+1)); n=$(printf "r%02d" $i); "$YT" -q --no-warnings --no-playlist -o "$out/$n.%(ext)s" --write-info-json "$u" || echo "FAILED $u"; sleep 8; done
for f in "$out"/r*.info.json; do python3 -c "import json,sys;d=json.load(open(sys.argv[1]));print(sys.argv[1].split('/')[-1], d.get('view_count'), d.get('like_count'), (d.get('description') or '')[:80].replace(chr(10),' '))" "$f"; done
