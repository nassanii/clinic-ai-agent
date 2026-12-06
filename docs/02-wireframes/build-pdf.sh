#!/bin/zsh
# Renders wireframes.html to wireframes.pdf (one sheet per page) with headless Chrome.
set -e
HERE="${0:A:h}"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=15000 --print-to-pdf="$HERE/wireframes.pdf" "file://$HERE/wireframes.html" 2>/dev/null
echo "built wireframes.pdf"
