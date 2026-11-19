#!/bin/bash
# Fetch one query: $1=key $2=query
key="$1"; query="$2"
DIR=/home/z/my-project/scripts/img
timeout 200 z-ai image-search -q "$query" --count 6 --gl us --no-rank > "$DIR/$key.out" 2>/dev/null
awk 'BEGIN{found=0} /^\{/{found=1} found{print}' "$DIR/$key.out" > "$DIR/$key.json" 2>/dev/null
if ! bun -e "JSON.parse(require('fs').readFileSync('$DIR/$key.json','utf8'))" >/dev/null 2>&1; then
  echo "fail $key" >> "$DIR/failures.txt"
fi
rm -f "$DIR/$key.out"
