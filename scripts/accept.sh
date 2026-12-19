#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
npm test
npm run build
node --test tests/offline.mjs
test -s dist/index.html
test -s tests/dispatch.test.mjs
test -s tests/freight.test.mjs
test -s tests/emergency.test.mjs
test -s tests/campaign.test.mjs
for control in campaign route offline passing emergency washout bulletin warning eta freight manifest yards A B east west pause restart sound; do
  grep -q "id=\"$control\"" dist/index.html
done
for asset in icons/favicon.svg icons/icon-32.png icons/icon-180.png icons/controls.svg icons/instruments.svg runaway-rails-social.png; do
  test -s "dist/$asset"
  cmp "public/$asset" "dist/$asset"
done
cmp node_modules/three/LICENSE dist/three-LICENSE.txt
echo "accept: ok"
