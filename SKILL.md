---
name: content-generator
description: Produce Instagram-ready short-form videos such as Reels, Shorts, TikToks, and vertical social clips. Use when asked to turn prepared storyboard/assets or a single raw video take into a polished 1080x1920 cut with HyperFrames composition, mobile captions, edits, overlays, GSAP animations, thumbnail creation, and final_with_thumbnail.mp4 delivery.
---

# Content Generator

## Goal

Turn prepared assets or one raw video take into a publishable Instagram-ready vertical video.

Primary deliverables:

- `../renders/final.mp4`
- `thumbnail.png`
- `../renders/final_with_thumbnail.mp4`

Use the bundled Vibeperform defaults when the user does not provide another brand or style source. If the user provides job-specific brand files, style notes, or approved direction, let those override the bundled defaults.

Bundled reusable assets:

- Vibeperform brand and production defaults: `references/vibeperform/`
- HyperFrames caption-edit template: `assets/templates/hyperframes/vibeperform-caption-edit/`
- Visual preview PNGs for cards and overlays: `assets/template-previews/`
- Companion thumbnail skill: `skills/video-thumbnail/`

## Tools

Companion skills:

- `hyperframes` for composition architecture, render-safe HTML, captions, layout, and data attributes.
- `hyperframes-cli` for init, lint, validate, inspect, preview, and render.
- `gsap` for deterministic paused animation timelines.
- `hyperframes-media` or available media helpers for transcription, TTS, and background removal when needed.
- Bundled `skills/video-thumbnail` or the configured thumbnail script for social cover creation and frame-0 integration.

Runtime tools:

- Node.js and `npx hyperframes`.
- `ffmpeg` and `ffprobe`.
- Python 3 with Pillow for thumbnail dimension checks.

Input processes:

- Generate a word-level transcript when the user provides only a raw video take.
- Group captions into short mobile-readable lines.
- Scan supporting context assets when provided, such as images, URLs, HTML, screenshots, PDFs, diagrams, and short text snippets.
- Inspect the HyperFrames composition before rendering.
- Integrate the thumbnail as video frame 0, not only as MP4 cover art.

## German TTS Script Preparation

When using a German-only TTS voice such as Thorsten, prepare a dedicated spoken script instead of forcing the visual or canonical copy to change. Store it in the job source folder when possible, for example `source/voiceover-thorsten-de.txt`.

- Translate English marketing terms to natural German wherever practical for spoken audio.
- Keep canonical brand names, domains, product names, and approved campaign copy unchanged on screen unless the user explicitly wants visual copy changed.
- For unavoidable English words, write a German phonetic approximation in the spoken script. Example: keep `Goodbean Coffee` or `goodbean.coffee` visually, but speak it as `Guddbien - Kofi`.
- Record the chosen spoken pronunciation in `08_content-edit-plan.md` so rerenders and revisions stay consistent.
- After changing spoken text, generate a short TTS pass, check the exact duration with `ffprobe`, update the HyperFrames audio `data-duration`, and rerender the affected outputs.

## Bundled Vibeperform Defaults

Use `references/vibeperform/` as the default brand and production reference pack for Vibeperform-style edits. Read only the files needed for the job:

- `brandbook.md`: positioning, values, tone, colors, visual identity, and messaging foundations.
- `content-context.md`: default Reel context, target audience, supported claims, claim guardrails, and tone.
- `social-caption-workflow.md`: end-to-end captioned social video workflow, including normalization, transcript, caption grouping, HyperFrames, and checks.
- `visual-caption-rules.md`: motion, caption, match-cut, and visual transition rules.
- `premium-gradient-rules.md`: rules for premium gradients, abstract backgrounds, hook cards, CTA cards, and proof cards.
- `raw-video-audio-polish-rules.md`: practical polish rules for raw-video audio, denoising, loudness, and voice clarity.

Default precedence:

1. Use explicit user instructions for the current job.
2. Use job-specific brand/style/source files when provided.
3. Use `references/vibeperform/` for Vibeperform defaults.
4. Use a clean generic short-form style only when the user clearly does not want Vibeperform styling.

## Visual Template Previews

Use the packaged PNGs in `assets/template-previews/` to visually compare overlay and card options before choosing layers for an edit. These previews are references for the agent and user; do not copy them into a job render unless the user explicitly wants a static image asset.

Available preview files:

- `remaining-templates-overview.png`
- `template-background-shine.png`
- `template-progress-ribbon.png`
- `template-hook-title.png`
- `template-process-steps.png`
- `template-screen-callout.png`
- `template-proof-metric.png`
- `template-security-badge.png`
- `template-cta-lower-third.png`
- `template-mini-note.png`
- `premium-gradient-1.2s.png`
- `premium-gradient-4.2s.png`
- `premium-gradient-6.8s.png`
- `premium-gradient-background-4.2s.png`

Prefer these previews when explaining options such as hook/title cards, process steps, proof metrics, screen callouts, lower thirds, mini notes, security badges, and premium gradient cards.

## Visual Storytelling Inserts

Use visual storytelling inserts when the audio explains something that becomes clearer with a concrete visual. Inserts must clarify, prove, compare, structure, or contextualize the spoken point. Do not add them as decoration.

Supported insert sources:

- Local images: PNG, JPG, WebP, SVG.
- URLs: capture the page to a local screenshot before final render.
- HTML: capture trusted local HTML to a local PNG by default; iframe only for trusted, static, local iteration.
- Screenshots, diagrams, PDFs converted to images, short text snippets, and simple data points.

Visual planning rubric:

1. What is being explained in this audio segment?
2. Which part is best shown graphically instead of only captioned?
3. Which provided asset supports or proves that point?
4. Should this beat use raw footage, talking-head plus overlay, image proof, URL card, page screenshot, HTML capture, comparison, or abstract explainer animation?
5. What text or detail must remain readable on a 1080x1920 mobile render?

Default layer choices:

- `visual-asset`: supplied image, screenshot, diagram, UI proof, or PNG/WebP/SVG visual.
- `url-card`: referenced URL or page with title, URL, optional favicon, and optional local screenshot.
- `html-capture`: local screenshot of provided HTML; use live iframe only for trusted local drafts.
- `explainer-sequence`: animated process, framework, or step-by-step concept.
- `comparison-panel`: before/after, claim/evidence, old/new, or problem/solution beat.

Prefer the existing snippet layers first, then these visual insert layers. Use bespoke HyperFrames scene work only when a storyboarded beat cannot be expressed with the reusable layer config.

All remote pages, arbitrary HTML, and external visual assets must be converted or copied into the job folder before final render. HyperFrames renders should use local paths and must not depend on live network loading.

## Bundled HyperFrames Template

Use `assets/templates/hyperframes/vibeperform-caption-edit/` as the canonical reusable template for captioned short-form edits unless the user provides a more specific template. Resolve the template path from the installed skill directory, then copy these files into the job `hyperframes/` directory:

```bash
TEMPLATE_DIR="${CONTENT_GENERATOR_SKILL_DIR}/assets/templates/hyperframes/vibeperform-caption-edit"

cp "$TEMPLATE_DIR/index.html" .
cp "$TEMPLATE_DIR/styles.css" .
cp "$TEMPLATE_DIR/caption-engine.js" .
cp "$TEMPLATE_DIR/snippet-layers.js" .
cp "$TEMPLATE_DIR/build-data.mjs" .
cp "$TEMPLATE_DIR/caption-overrides.json" .
```

Use `caption-groups.example.json` and `edit-config.example.json` as shape references only; generate job-specific `caption-groups.json` and `edit-config.json`.

For premium gradient cards and abstract backgrounds, read `references/vibeperform/premium-gradient-rules.md` and `assets/templates/hyperframes/vibeperform-caption-edit/premium-gradient-template-spec.md` before configuring those layers.

For visual storytelling inserts, use the layer types documented in `assets/templates/hyperframes/vibeperform-caption-edit/README.md`. Keep `index.html`, `styles.css`, `caption-engine.js`, and `snippet-layers.js` stable; express job-specific insert choices through `edit-config.json`.

## Intake Paths

### Prepared Workflow

Use this path when the user provides storyboard, asset-intake notes, transcript, normalized footage, brand guidance, or reusable templates.

Accept any available project files, including:

- `05_script-storyboard.md`
- `07_asset-intake.md`
- Normalized footage
- Word-level transcript
- Supporting visual context such as PNG/JPG/WebP/SVG files, screenshots, local HTML, URLs, PDFs to convert into images, diagrams, text snippets, or data points
- Job-specific brand guidance such as `03_vibeperform-context.md`, otherwise use `references/vibeperform/content-context.md`
- Job-specific social caption guidance, otherwise use `references/vibeperform/social-caption-workflow.md`
- Reusable HyperFrames template such as the bundled `assets/templates/hyperframes/vibeperform-caption-edit/`

Do not require every file if the user has provided enough source material to produce the edit.

When supporting context assets exist, build an asset map before writing the edit plan:

- Original source path or URL.
- Local render-safe path inside the job folder.
- Asset type: `image`, `url`, `html`, `screenshot`, `diagram`, `data`, or `text`.
- Intended role: `proof`, `context`, `definition`, `step`, `comparison`, or `cta`.
- The spoken segment or storyboard beat it supports.
- Whether it needs capture, conversion, cropping, redaction, or simplification before render.

### Single Take Workflow

Use this path when the user provides one raw vertical or horizontal video and asks for an Instagram-ready cut.

1. Inspect the video for aspect ratio, duration, audio presence, face placement, screen content, and obvious unusable sections.
2. Transcribe the audio and create word-level timings.
3. Find the strongest hook moment and place it in the first 1.5 seconds.
4. Remove dead air, false starts, long pauses, duplicated phrasing, and weak openings while preserving meaning.
5. Build a concise edit with punch-ins, caption emphasis, proof moments, and callouts only where they support comprehension.
6. Render a 1080x1920 vertical video, create `thumbnail.png`, integrate it as frame 0, and return `../renders/final_with_thumbnail.mp4`.

If the source is horizontal, crop or reframe around the subject and important screen details. If the source contains screen recordings, zoom only enough to make mobile details readable. For Vibeperform-style single-take edits, use `references/vibeperform/brandbook.md`, `references/vibeperform/content-context.md`, and `references/vibeperform/raw-video-audio-polish-rules.md` as defaults.

## Production Process

### 1. Plan

Before building, determine:

- Hook and first-frame strategy.
- Final duration and cut structure.
- Spoken-audio structure: hook, setup, explanation beats, proof beats, and close.
- Caption language, grouping, safe zones, and emphasis words.
- Media map, track map, and audio timing.
- Visual evidence map from provided context assets.
- Beat-by-beat storyboard with timing, captions, raw-footage sections, overlays, graphical inserts, transitions, and SFX intent.
- Overlay, callout, punch-in, transition, or background-removal needs.
- Thumbnail source frame/time, text, and accent words.
- Render target, usually 1080x1920 at 30 fps unless the user requests otherwise.

Write `08_content-edit-plan.md` when the job has a persistent project folder. Include asset map, caption plan, effects, render settings, thumbnail plan, output paths, and publishing notes.

If supporting context assets exist, include a `Visual Inserts` section in `08_content-edit-plan.md` with:

- Source path or URL.
- Asset type: `image`, `url`, `html`, `screenshot`, `diagram`, `data`, or `text`.
- Role: `proof`, `context`, `definition`, `step`, `comparison`, or `cta`.
- Timing range tied to the audio.
- Selected layer type or a note that a custom HyperFrames scene is required.
- Safe-zone, caption-overlap, and mobile-readability notes.

When the edit needs cards or visual inserts, review `assets/template-previews/remaining-templates-overview.png` and the matching individual preview PNGs before selecting snippet layers.

### 2. Build

- Use HTML as the source of truth.
- Use a root composition with `data-composition-id`, `data-start="0"`, `data-width="1080"`, `data-height="1920"`, and correct `data-duration`.
- Use muted video elements plus separate audio elements when separate timing control is needed.
- Use `data-track-index` so same-track clips do not overlap.
- Use CSS `z-index` for visual layering.
- Build the most visible layout state before adding animation.
- Use GSAP paused timelines registered on `window.__timelines` with the exact composition ID.
- Do not call `tl.play()` for render-critical motion.
- Keep all loops finite.
- Build render-critical caption and edit data synchronously. Do not use async `fetch()` for data needed by HyperFrames at render time.
- Use local render-safe paths for all visual insert assets. Do not reference live URLs, absolute filesystem paths, or external network assets from final composition HTML.

When using the fixed caption-edit template, copy the bundled reusable template into the job `hyperframes/` directory or use an exact local copy, then generate only:

```text
caption-groups.json
edit-config.json
data.generated.js
```

Build the wrapper before lint, inspect, or render:

```bash
node build-data.mjs --captions caption-groups.json --config edit-config.json --output data.generated.js
```

### 3. Edit

- Make the first 1.5 seconds visually and verbally clear.
- Keep captions short, mobile-readable, and away from faces and Instagram UI.
- Use 2 to 4 words per caption line. Never show more than 4 words on one caption line.
- Emphasize only important words, such as product names, proof terms, outcomes, or concept-specific vocabulary.
- Preserve faces, gestures, proof visuals, and the natural intent of the source.
- Use cuts and motion to support meaning, not decoration.
- Use graphical or animated inserts only when they make the spoken explanation clearer, more concrete, or easier to trust.
- For each insert, decide whether the beat should show talking-head footage only, talking-head plus overlay, full graphical insert, screenshot/page proof, or abstract explainer animation.
- Keep inserted page text, URL cards, labels, and diagrams large enough to read on mobile. Prefer one short label over multiple small labels.
- Use sound effects only when licensed or locally available.

Useful effects:

- Punch-in on important phrases.
- Kinetic captions with word emphasis.
- UI callout boxes for demos.
- Timeline progress or step markers.
- Freeze frame plus annotation for proof.
- Visual asset proof cards.
- URL cards or page screenshots when the audio references a page.
- HTML captures for supplied local pages or mockups.
- Explainer sequences for processes, frameworks, or transformations.
- Comparison panels for before/after or claim/evidence beats.
- Text behind subject when background removal is reliable.
- Motion blur or whip cuts only when they fit the edit style.

### 4. Render

Run from the job `hyperframes/` directory:

```bash
npx hyperframes lint .
npx hyperframes validate . --timeout 5000
npx hyperframes inspect . --samples 8
npx hyperframes render . --output ../renders/final.mp4 --quality high --fps 30 > ../checks/render.log 2>&1
tail -n 40 ../checks/render.log
```

Only read the final summary or the last 20 to 40 log lines unless the render failed and targeted log inspection is needed.

### 5. Thumbnail

After rendering, create and integrate the thumbnail.

- Keep the HyperFrames render at `../renders/final.mp4`.
- Generate `thumbnail.png` from `../renders/final.mp4` or a normalized source video.
- Use short thumbnail text: 2 to 6 words, with 1 to 2 accent words.
- Keep `thumbnail.png` as a standalone file for manual upload or review.
- Create the publishable video at `../renders/final_with_thumbnail.mp4`.
- Integrate `thumbnail.png` as frame 0 by replacing the original first video frame, not by adding an intro.
- Preserve the original duration, frame count, audio timing, and audio stream.
- Treat MP4 `attached_pic` cover art as optional only; many social platforms ignore it.

Example integration flow:

```bash
CONTENT_GENERATOR_SKILL_DIR="${CONTENT_GENERATOR_SKILL_DIR:-/path/to/content-generator}"
VIDEO_THUMBNAIL_SCRIPT="${VIDEO_THUMBNAIL_SCRIPT:-$CONTENT_GENERATOR_SKILL_DIR/skills/video-thumbnail/scripts/create_thumbnail.py}"

python3 "$VIDEO_THUMBNAIL_SCRIPT" ../renders/final.mp4 \
  --format portrait \
  --text "Dein Titel hier" \
  --accent-words "Titel" \
  --time 2.2 \
  --output thumbnail.png

python3 - <<'PY'
from PIL import Image
im = Image.open("thumbnail.png")
print(im.size)
assert im.size == (1080, 1920)
PY

ffprobe -v error \
  -select_streams v:0 \
  -show_entries stream=avg_frame_rate,nb_frames,duration,width,height \
  -of json \
  ../renders/final.mp4 > ../checks/final-before-thumbnail.json

ffmpeg -y \
  -i thumbnail.png \
  -i ../renders/final.mp4 \
  -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p,trim=end_frame=1,setpts=PTS-STARTPTS[thumb];[1:v]trim=start_frame=1,setpts=PTS-STARTPTS[main];[thumb][main]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -map 1:a:0 \
  -c:v libx264 -r 30 -g 30 -keyint_min 30 -sc_threshold 0 -pix_fmt yuv420p -preset veryfast -crf 18 \
  -c:a copy \
  -movflags +faststart \
  ../renders/final_with_thumbnail.mp4

ffprobe -v error \
  -select_streams v:0 \
  -show_entries stream=avg_frame_rate,nb_frames,duration,width,height \
  -of json \
  ../renders/final_with_thumbnail.mp4 > ../checks/final-with-thumbnail.json

ffmpeg -y \
  -i ../renders/final_with_thumbnail.mp4 \
  -vf "select=eq(n\,0)" \
  -frames:v 1 \
  ../checks/with-thumbnail-frame0.png

ffmpeg -y \
  -i ../renders/final_with_thumbnail.mp4 \
  -vf "select=eq(n\,1)" \
  -frames:v 1 \
  ../checks/with-thumbnail-frame1.png
```

## Verification

Before returning the job:

- Confirm `thumbnail.png` is 1080x1920.
- Confirm frame 0 is the thumbnail.
- Confirm frame 1 is already the actual video.
- Confirm `../renders/final_with_thumbnail.mp4` remains 1080x1920.
- Confirm duration and frame count did not grow.
- Confirm audio is not shifted.
- Inspect the composition or output visually for mobile readability, safe zones, and caption placement.
- Inspect every visual insert frame for missing assets, remote-load failures, readable text, caption overlap, and alignment with the spoken segment.

## Stop Conditions

- Stop and ask for the source video if no usable footage or media file was provided.
- Stop and ask for direction if the user requires a brand identity other than Vibeperform and no brand source or style notes are available.
- Stop and ask for inspection if the final composition cannot be inspected visually.
