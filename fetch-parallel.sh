#!/bin/bash
# fetch-parallel.sh <course-id> <start> <end> [concurrency]
# Parallel transcript fetch. Idempotent. Needs courses/<id>/playlist.tsv to exist.
set -uo pipefail
CID="${1:?course id}"; START="${2:?start}"; END="${3:?end}"; PAR="${4:-6}"
ROOT="$HOME/kali-course/courses/$CID"
OUT="$ROOT/transcripts"; mkdir -p "$OUT"
export OUT

worker(){
  local nn="$1" id="$2" f
  f="$OUT/ep${nn}.txt"
  [ -s "$f" ] && { echo "SKIP $nn"; return; }
  if ~/.local/bin/yt-transcript "https://www.youtube.com/watch?v=${id}" > "$f" 2>/dev/null && [ -s "$f" ]; then
    echo "OK $nn"
  else
    echo "FAIL $nn"; rm -f "$f"
  fi
}
export -f worker

awk -F'\t' -v s="$START" -v e="$END" '{n=$1+0; if(n>=s && n<=e) printf "%02d %s\n", n, $2}' "$ROOT/playlist.tsv" \
  | xargs -P "$PAR" -L1 bash -c 'worker "$1" "$2"' _
echo "=== $CID transcripts on disk: $(ls "$OUT"/ep*.txt 2>/dev/null | wc -l | tr -d ' ') ==="
