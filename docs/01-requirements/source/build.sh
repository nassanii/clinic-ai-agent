#!/bin/zsh
# Renders the SRS HTML sources to PDF with headless Chrome.
# Usage: ./build.sh   (run from this folder)
set -e
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
HERE="${0:A:h}"
OUT="${HERE:h}"
for lang in en ar; do
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
    --virtual-time-budget=15000 --run-all-compositor-stages-before-draw \
    --print-to-pdf="$OUT/SRS-v0.4-$lang.pdf" \
    "file://$HERE/srs-$lang.html" 2>/dev/null
  [ -f "$HERE/srs-$lang.html" ] && echo "built SRS-v0.4-$lang.pdf"
done
