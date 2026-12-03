#!/usr/bin/env python3
"""Print a candidate script cut before its twist (for the blind viewer), or the rest with --rest.
usage: python3 tools/script_prefix.py candidates.json <id> [--rest]"""
import json, sys
C = {c['id']: c for c in json.load(open(sys.argv[1]))}; c = C[sys.argv[2]]; k = c['twist_beat_index']
B = c['beats'][k:] if '--rest' in sys.argv else c['beats'][:k]
print('\n'.join(b['text'] for b in B))
