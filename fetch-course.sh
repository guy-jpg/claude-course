#!/bin/bash
# fetch-course.sh <course-id> <playlist-url> <start> <end>
# Saves transcripts to courses/<id>/transcripts/epNN.txt and an index tsv.
set -uo pipefail
CID="${1:?course id}"; PL="${2:?playlist url}"; START="${3:?start}"; END="${4:?end}"
ROOT="$HOME/kali-course/courses/$CID"
OUT="$ROOT/transcripts"
mkdir -p "$OUT"

# build index (index<TAB>id<TAB>title)
~/.local/bin/yt-dlp --flat-playlist --print "%(playlist_index)s|%(id)s|%(title)s" "$PL" 2>/dev/null \
  | tr '|' '\t' > "$ROOT/playlist.tsv"
echo "index: $(wc -l < "$ROOT/playlist.tsv") videos"

done=0; skip=0; fail=0
while IFS=$'\t' read -r idx id title; do
    n=$((10#$idx))
    [ "$n" -lt "$START" ] && continue
    [ "$n" -gt "$END" ] && continue
    nn=$(printf "%02d" "$n")
    f="$OUT/ep${nn}.txt"
    if [ -s "$f" ]; then echo "SKIP ep${nn}"; skip=$((skip+1)); continue; fi
    echo "FETCH ep${nn}: $title"
    if ~/.local/bin/yt-transcript "https://www.youtube.com/watch?v=${id}" > "$f" 2>/dev/null && [ -s "$f" ]; then
        echo "  OK ep${nn} ($(wc -w < "$f") words)"; done=$((done+1))
    else
        echo "  FAIL ep${nn}"; rm -f "$f"; fail=$((fail+1))
    fi
    sleep 1
done < "$ROOT/playlist.tsv"
echo "=== DONE $CID: $done fetched, $skip skipped, $fail failed ==="
