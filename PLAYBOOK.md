# Daily Short: playbook

Every evening (8–9 pm Pakistan time) one new YouTube Short is researched, made and posted to the channel **Inside your body** (channel id `UCSTGrtiTSh-3075DzhKjKDQ`), with no human in the loop. Follow these steps in order. If any step fails in a way you can't fix, **do not post**: send the owner a short message saying what failed.

## 0. Setup (fresh session)
```bash
cd /home/claude && git clone --depth 1 https://github.com/KhubaibKhawaja2025/idk-jus-for-yt-shorts && cd idk-jus-for-yt-shorts && tools/setup.sh
```
Work in `work/<slug>/` (git-ignored). Read `log/posted.md` first.

## 1. Check what's working
Use the Zapier YouTube connection (`execute_zapier_read_action`, YouTube app, action `_zap_raw_request`, tool `youtube_make_api_get_request`, params `url`, `querystring`, `method: GET`, `fail_on_errors: false`):
- `https://www.googleapis.com/youtube/v3/videos` with `part=statistics&id=<ids from the log>` for views, likes and comments.
- Optionally `https://youtubeanalytics.googleapis.com/v2/reports` with `ids=channel==MINE`, `metrics=views,averageViewDuration,averageViewPercentage,likes,comments,subscribersGained`, `dimensions=video` for retention.
Update the stats column in `log/posted.md`.

## 2. Pick the topic
What has worked so far (see the log for the latest numbers):
- **Best:** a *challenge the viewer does while watching* ("try not to blink", "try not to yawn", "pinch your nose and hum") plus an effortless comment (YES/NO, or a number such as their time). Put the challenge and the comment ask in the first 2–3 seconds, and repeat the ask at the end.
- **Good for views:** everyday body habits people already wonder about (knuckle cracking, cuts).
- **Weak:** long videos (45 s did badly), textbook topics with no viewer action, comment questions only at the very end.
Rules: stay in the "what's happening inside your body" niche; never repeat a topic in the log; keep it **30–38 s**; nothing dangerous to try (no breath-holding in water, nothing that could injure), no medical advice; no brands, characters, celebrities or copyrighted material.

## 3. Check the facts
Use web search. Every number or claim in the narration must come from a source you found today, and debated science must be called a theory. Keep a list of sources for the report.

## 4. Script and voice
6–7 short narration lines, ~30–38 s total. Line 1 is the hook + challenge + comment ask. Last line repeats the comment ask.
```bash
mkdir -p work/SLUG && python3 - <<'PY'  # write work/SLUG/lines.json as a JSON list of the lines
PY
python3 tools/synth.py work/SLUG/lines.json   # prints each line's length and its internal pauses
```
Place lines back to back with ~0.45 s gaps (start of line n+1 = end of line n + 0.45). Duration = last end + ~1.8 s.

## 5. Build the animation (Bio Glow style)
Write `work/SLUG/style.js`, modelled on the closest example in `styles/` (each is a complete, working Short). Keep the house style:
- Deep red background `#3a070b`, glossy forms, glows, vignette and grain; fonts `HEAD()` (Space Grotesk 700) and `MONO()` (JetBrains Mono).
- Top band (0–330 px): hook title, then a two-line section header per narration line (white line + coral `#ff8f7d` line).
- Bottom band (1040–1200 px): a live HUD (timer, counter, meter or waveform) tied to the topic.
- Labels with leader lines pointing at the thing being named; YES/NO chips for the final ask.
- A `TL` object of beat times taken from the narration pauses; `explainer(ctx, t)` draws a frame; `scoreSound(k)` is the sound design (always duck under the voice with `vo`).
- Visuals must be original: no recognisable characters, logos or real people.
Then `work/SLUG/config.json`: `{"title": "...", "style": "work/SLUG/style.js", "duration": D, "poster": T, "starts": [...]}`.
```bash
python3 tools/build.py work/SLUG/config.json
python3 tools/render.py work/SLUG/page.html stills 1.5,6,12,18,24,30,35 work/SLUG/stills && tools/sheet.sh work/SLUG/stills work/SLUG/sheet.jpg 180
```
**Look at the sheet** (Read the jpg). Fix anything cut off, overlapping, unreadable, blown out or empty, and re-check. Then:
```bash
tools/render_all.sh work/SLUG SLUG      # ~5–10 min; writes work/SLUG/SLUG.mp4 and work/SLUG/review.jpg
```
Look at `review.jpg` before posting.

## 6. Post
```bash
tools/drop.sh work/SLUG/SLUG.mp4   # prints a public raw URL (branch drop-test, force-pushed)
curl -sI "<URL>" | head -3            # wait until it returns 200 with the right content-length
```
Zapier YouTube **Upload Video** (`execute_zapier_write_action`, action `upload_video`, tool `youtube_upload_video`):
`title` (ends with ` #shorts`, has the hook), `description` (the comment ask first, then a 2–3 sentence summary of the facts, then `#biology #science #humanbody` + one topic tag), `video` = the raw URL, `privacy_status: public`, `category_id: "27"`, `tags` (6–8), `default_language: en`, `default_audio_language: en`.
Then verify with `videos?part=status,processingDetails&id=<id>` (`uploadStatus` uploaded/processed), and run `tools/clear_drop.sh`. Branch deletes are blocked here, so never create other branches.
Then post **one** top-level comment from the channel that repeats the comment ask in a friendly way (e.g. "Be honest 👀 Could you do it? YES or NO 👇"): `execute_zapier_write_action`, action `_zap_raw_request`, tool `youtube_make_api_mutating_request`, `url` `https://www.googleapis.com/youtube/v3/commentThreads`, `method: POST`, `querystring: {part: snippet}`, `headers: {Content-Type: application/json}`, `body` = `{"snippet":{"videoId":"<id>","topLevelComment":{"snippet":{"textOriginal":"<text>"}}}}`, `fail_on_errors: false`. Only that one comment; don't reply to viewers.

## 7. Log and report
Add a row to `log/posted.md`, commit and push to `main`. Send the owner one short message: the Short's link, the topic, and one line on why it was picked.
