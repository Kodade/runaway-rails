#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
npm test
npm run build
test -s dist/index.html
cmp node_modules/three/LICENSE dist/three-LICENSE.txt
echo "accept: ok"
