#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for script in site/*.js site/*/*.js; do
  node --check "$script"
done
node site/retries/test.cjs
node tests/energy.cjs
python3 tests/links.py

python3 -m unittest discover -s engineering -v
