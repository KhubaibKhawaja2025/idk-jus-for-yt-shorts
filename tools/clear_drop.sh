#!/bin/bash
# Replace the dropped video with a placeholder (force-push), once YouTube has the upload.
set -e; ROOT=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); URL=$(git -C "$ROOT" remote get-url origin)
cd "$T" && git init -q && git checkout -q --orphan drop-test && echo "No video here right now." > README.md && git add README.md
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "Clear video drop

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -qf "$URL" drop-test:drop-test && echo cleared
