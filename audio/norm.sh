#!/bin/bash
# two-pass loudness normalisation to -14 LUFS / -1.5 dBTP
# Optional: TP=-2.2 (headroom so the AAC encode stays under -1.5), PRE='<ffmpeg filter>' run before loudnorm
# (episode 5: PRE='acompressor=threshold=-22dB:ratio=1.6:attack=20:release=250:makeup=1' brings LRA under 3).
TP=${TP:--1.5}; PRE=${PRE:-anull}
J=$(ffmpeg -hide_banner -i "$1" -af "$PRE,loudnorm=I=-14:TP=$TP:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -v error -i "$1" -af "$PRE,loudnorm=I=-14:TP=$TP:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a pcm_s16le "$2"
