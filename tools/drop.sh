#!/bin/bash
# Put an MP4 on the public "drop-test" branch (force-pushed, one commit) and print its raw download URL for Zapier.
#   tools/drop.sh FILE.mp4
# After the YouTube upload is confirmed, run tools/clear_drop.sh to replace the video with a placeholder.
# (Branch deletes are blocked from this environment, so the same branch is reused every day.)
set -e; F=$(realpath "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); URL=$(git -C "$ROOT" remote get-url origin)
cd "$T" && git init -q && git checkout -q --orphan drop-test && cp "$F" video.mp4 && git add video.mp4
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "Temporary video drop for YouTube upload

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -qf "$URL" drop-test:drop-test
echo "https://raw.githubusercontent.com/KhubaibKhawaja2025/idk-jus-for-yt-shorts/drop-test/video.mp4?v=$(date +%s)"
