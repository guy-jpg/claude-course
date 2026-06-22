#!/bin/bash
# Fetch transcripts for episodes 13..72 into ~/kali-course/transcripts/epNN.txt
# Throttled to avoid YouTube rate-limiting. Idempotent: skips non-empty files.
set -uo pipefail

DIR="$HOME/kali-course"
OUT="$DIR/transcripts"
mkdir -p "$OUT"

done=0; skip=0; fail=0
while IFS=$'\t' read -r idx id title; do
    n=$((10#$idx))
    [ "$n" -lt 13 ] && continue
    [ "$n" -gt 72 ] && continue
    nn=$(printf "%02d" "$n")
    f="$OUT/ep${nn}.txt"

    if [ -s "$f" ]; then
        echo "SKIP ep${nn} (already have it)"
        skip=$((skip+1))
        continue
    fi

    echo "FETCH ep${nn}: $title"
    if ~/.local/bin/yt-transcript "https://www.youtube.com/watch?v=${id}" > "$f" 2>/dev/null && [ -s "$f" ]; then
        echo "  OK ep${nn} ($(wc -w < "$f") words)"
        done=$((done+1))
    else
        echo "  FAIL ep${nn}"
        rm -f "$f"
        fail=$((fail+1))
    fi
    sleep 1   # throttle
done < "$DIR/playlist.tsv"

echo "=== DONE: $done fetched, $skip skipped, $fail failed ==="
