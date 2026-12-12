#!/usr/bin/env bash
# Downloads the official RealWorld e2e suite into e2e/specs.
# Pinned to one commit, so a change upstream never breaks CI without a change here.
set -euo pipefail

REF="${REALWORLD_SPECS_REF:-4248dbe042138a357578c15a655a38c12abba353}"
DEST="$(cd "$(dirname "$0")/.." && pwd)/e2e/specs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

git -C "$TMP" init -q
git -C "$TMP" remote add origin https://github.com/realworld-apps/realworld.git
git -C "$TMP" sparse-checkout set specs/e2e
git -C "$TMP" fetch -q --depth 1 origin "$REF"
git -C "$TMP" checkout -q FETCH_HEAD

rm -rf "$DEST"
cp -R "$TMP/specs/e2e" "$DEST"
echo "RealWorld e2e specs at $REF -> e2e/specs"
