#!/bin/bash
# Tells Bing (and other IndexNow search engines) that the pages changed.
# Run AFTER the site is live at https://megacook.si. Safe to run again after any update.
set -e
KEY="94fe131c07ce0754a316feffe7112e68"
HOST="megacook.si"
SITEMAP="$(dirname "$0")/../site/sitemap.xml"
URLS=$(grep -o '<loc>[^<]*</loc>' "$SITEMAP" | sed 's/<loc>//;s/<\/loc>//' | awk '{printf "%s\"%s\"", (NR>1?",":""), $0}')
# The key file must be reachable first, or the submission is rejected.
curl -fsS "https://$HOST/$KEY.txt" >/dev/null || { echo "Key file not reachable at https://$HOST/$KEY.txt - is the site live?"; exit 1; }
curl -sS -o /dev/null -w "IndexNow answered: %{http_code} (200 or 202 means accepted)\n" \
  -X POST "https://api.indexnow.org/indexnow" -H "Content-Type: application/json; charset=utf-8" \
  -d "{\"host\":\"$HOST\",\"key\":\"$KEY\",\"keyLocation\":\"https://$HOST/$KEY.txt\",\"urlList\":[$URLS]}"
