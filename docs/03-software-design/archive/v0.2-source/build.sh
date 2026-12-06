#!/bin/zsh
# Renders the Software Design Description (CLN-SDD-001) to PDF with headless Chrome.
# Fonts come from Google Fonts, so the build needs an internet connection.
set -e
HERE="${0:A:h}"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=60000 --run-all-compositor-stages-before-draw \
  --print-to-pdf="${HERE:h}/SDD-v0.2-ar.pdf" "file://$HERE/sdd.html" 2>/dev/null
echo "built SDD-v0.2-ar.pdf"
