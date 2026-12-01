#!/bin/bash
# One-time setup on a fresh machine (Linux). Run from the repo root: bash tools/setup.sh
set -e
command -v ffmpeg >/dev/null || { echo "Installing ffmpeg"; apt-get update -qq && apt-get install -y -qq ffmpeg; }
npm install --no-audit --no-fund
python3 -m venv .venv
.venv/bin/pip install -q faster-whisper numpy scipy soundfile yt-dlp
node -e "require('playwright')" 2>/dev/null || npm install --no-save playwright
echo "Setup done. Python tools: .venv/bin/python ...  Put the Gemini key in a file OUTSIDE the repo, e.g. ~/.gemini.key"

# listening skills: sound-ear is vendored in .claude/skills; audio-listening has no licence file, so fetch it here
[ -d .claude/skills/audio-listening ] || git clone -q --depth 1 https://github.com/wolframs/claude-audio-listening-skill .claude/skills/audio-listening
(cd .claude/skills/sound-ear && bash setup.sh --clap)
mkdir -p ~/.claude/skills && ln -sfn "$PWD/.claude/skills/sound-ear" ~/.claude/skills/sound-ear && ln -sfn "$PWD/.claude/skills/audio-listening" ~/.claude/skills/audio-listening
