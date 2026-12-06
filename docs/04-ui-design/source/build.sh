#!/bin/zsh
# Renders the design docs to PDF with headless Chrome. Fonts load from Google Fonts (needs internet).
# The screens are four HTML files (cover + 3 parts) joined into one PDF with pdfunite (poppler).
set -e
HERE="${0:A:h}"
OUT="${HERE:h}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
render() {
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
    --virtual-time-budget=20000 --run-all-compositor-stages-before-draw \
    --print-to-pdf="$2" "file://$HERE/$1" 2>/dev/null
}
render design-language.html "$OUT/design-language-revB.pdf"
echo "built design-language-revB.pdf"

TMP="$(mktemp -d)"
for f in ui-design-cover ui-design-part1 ui-design-part2 ui-design-part3; do
  render "$f.html" "$TMP/$f.pdf"
done
pdfunite "$TMP"/ui-design-cover.pdf "$TMP"/ui-design-part1.pdf "$TMP"/ui-design-part2.pdf "$TMP"/ui-design-part3.pdf "$OUT/UI design.pdf"
rm -r "$TMP"
echo "built UI design.pdf"
