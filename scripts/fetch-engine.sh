#!/usr/bin/env bash
#
# Fetch the pinned upstream Stockfish WASM build and assemble a runnable
# engine bundle under ./dist/.
#
# Reads STOCKFISH_VERSION for the upstream pinning. Produces:
#   dist/index.html
#   dist/bridge.js
#   dist/<ENGINE_JS>
#   dist/<ENGINE_WASM>

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

# shellcheck disable=SC1091
source ./STOCKFISH_VERSION

: "${UPSTREAM_REPO:?STOCKFISH_VERSION missing UPSTREAM_REPO}"
: "${UPSTREAM_TAG:?STOCKFISH_VERSION missing UPSTREAM_TAG}"
: "${ENGINE_JS:?STOCKFISH_VERSION missing ENGINE_JS}"
: "${ENGINE_WASM:?STOCKFISH_VERSION missing ENGINE_WASM}"

BASE_URL="https://github.com/${UPSTREAM_REPO}/releases/download/${UPSTREAM_TAG}"

echo "Fetching engine bundle"
echo "  upstream : ${UPSTREAM_REPO} @ ${UPSTREAM_TAG}"
echo "  js       : ${ENGINE_JS}"
echo "  wasm     : ${ENGINE_WASM}"
echo

mkdir -p dist

echo "Copying bridge sources..."
cp bridge.js dist/bridge.js
cp index.html dist/index.html

echo "Downloading ${ENGINE_JS}..."
curl -fsSL -o "dist/${ENGINE_JS}" "${BASE_URL}/${ENGINE_JS}"

echo "Downloading ${ENGINE_WASM}..."
curl -fsSL -o "dist/${ENGINE_WASM}" "${BASE_URL}/${ENGINE_WASM}"

echo
echo "Bundle assembled at ${REPO_ROOT}/dist/"
ls -la dist/
