#!/bin/bash
# Fetch medical imagery via z-ai image-search, 6 parallel jobs.
# Output: scripts/img/<key>.out (stdout) -> post-process to <key>.json
set -u
DIR=/home/z/my-project/scripts/img
mkdir -p "$DIR"
: > "$DIR/failures.txt"

while IFS= read -r line; do
  key="${line%%|*}"; query="${line#*|}"
  (
    timeout 240 z-ai image-search -q "$query" --count 6 --gl us --no-rank > "$DIR/$key.out" 2>/dev/null
    # strip SDK preamble, keep JSON only
    awk 'BEGIN{found=0} /^\{/{found=1} found{print}' "$DIR/$key.out" > "$DIR/$key.json" 2>/dev/null
    if ! node -e "JSON.parse(require('fs').readFileSync('$DIR/$key.json','utf8'))" >/dev/null 2>&1; then
      echo "fail $key" >> "$DIR/failures.txt"
    fi
    rm -f "$DIR/$key.out"
  ) &
  while [ "$(jobs -r | wc -l)" -ge 6 ]; do sleep 2; done
done < /home/z/my-project/scripts/queries.txt
wait
echo "ALL_DONE $(date)" >> "$DIR/fetch.log"
