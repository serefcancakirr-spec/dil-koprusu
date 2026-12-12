#!/usr/bin/env bash
# Runs every Dil Köprüsü test. Usage (from the repository root): bash tests/run-tests.sh
# Needs: pnpm install done, Node 22+, Playwright with Chromium.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/tests/out"; PORT="${PORT:-4290}"
mkdir -p "$OUT"
cd "$ROOT"

echo "== 1. typecheck"
pnpm run typecheck > "$OUT/typecheck.log" 2>&1 || { cat "$OUT/typecheck.log"; exit 1; }
echo "ok"

echo "== 2. logic tests"
node --test tests/model/*.test.ts 2>&1 | grep -E '^not ok|^# (tests|pass|fail)'

echo "== 3. browser tests: built like the GitHub Pages workflow, at the github.io sub-folder and at a custom domain"
for MODE in subfolder domain; do
  if [ "$MODE" = subfolder ]; then BP=/dil-koprusu/; PREFIX=/dil-koprusu; else BP=/; PREFIX=/; fi
  BASE_PATH=$BP NODE_ENV=production pnpm exec vite build --outDir "$OUT/pages-$MODE" --emptyOutDir > "$OUT/build-$MODE.log" 2>&1 \
    || { echo "build failed (see $OUT/build-$MODE.log)"; exit 1; }
  cp "$OUT/pages-$MODE/index.html" "$OUT/pages-$MODE/404.html"
  node tests/browser/pages-server.cjs "$OUT/pages-$MODE" "$PORT" "$PREFIX" > "$OUT/server.log" 2>&1 &
  PID=$!
  sleep 1
  for f in tests/browser/*-test.cjs; do
    name="$(basename "$f" .cjs)"
    node "$f" "http://127.0.0.1:$PORT${PREFIX%/}" > "$OUT/$name-$MODE.log" 2>&1
    echo "$name ($MODE): $(grep -c '^PASS' "$OUT/$name-$MODE.log") pass, $(grep -c '^FAIL' "$OUT/$name-$MODE.log") fail"
    grep -A1 '^FAIL' "$OUT/$name-$MODE.log"
  done
  { kill "$PID"; wait "$PID"; } 2>/dev/null || true
done
