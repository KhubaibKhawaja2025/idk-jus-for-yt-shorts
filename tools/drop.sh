#!/bin/bash
# Put an MP4 on a temporary public branch and print its raw download URL (for Zapier's YouTube upload).
#   tools/drop.sh FILE.mp4 BRANCH        e.g. tools/drop.sh work/x/x.mp4 drop-2026-12-04
# Remove it afterwards with: git push origin --delete BRANCH
set -e; F=$1; B=$2; ROOT=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d)
cd "$T" && git init -q && git checkout -q --orphan "$B" && cp "$ROOT/$F" "$T/video.mp4" 2>/dev/null || cp "$F" "$T/video.mp4"
git add video.mp4 && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "Temporary video drop for YouTube upload

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q "$(git -C "$ROOT" remote get-url origin)" "$B:$B"
echo "https://raw.githubusercontent.com/KhubaibKhawaja2025/idk-jus-for-yt-shorts/$B/video.mp4"
