#!/bin/bash
# One-time setup on a fresh machine (Linux). Run from the repo root: bash tools/setup.sh
set -e
command -v ffmpeg >/dev/null || { echo "Installing ffmpeg"; apt-get update -qq && apt-get install -y -qq ffmpeg; }
npm install --no-audit --no-fund
python3 -m venv .venv
.venv/bin/pip install -q faster-whisper numpy scipy soundfile yt-dlp
node -e "require('playwright')" 2>/dev/null || npm install --no-save playwright
echo "Setup done. Python tools: .venv/bin/python ...  Put the Gemini key in a file OUTSIDE the repo, e.g. ~/.gemini.key"
