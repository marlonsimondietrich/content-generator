---
name: mareike-marketing-content-generator
description: Produce branded marketing videos from prepared assets, raw takes, websites, or URLs, including square post/carousel motion assets, Reels, Shorts, TikToks, vertical social clips, and 16:9 YouTube or marketing videos. Use for a short initial Mareike goal-alignment conversation, target-aware QA, HyperFrames composition, flash-free GSAP entrances, Carter English TTS with automatic model download, thumbnails, and final delivery.
---

# Mareike Marketing Content Generator

## Goal

Turn prepared assets, a website or URL, or one raw video take into a publishable branded marketing video with Mareike Marketing's director-led workflow and project-local brand styling.

Core deliverable follows the aligned Artifact Mode:

- Video or animated content: `../renders/final.mp4`
- Static post: `../renders/final.png`
- Static carousel: ordered files such as `../renders/carousel/slide-01.png`

For video social publishing or when the user asks for a video cover/thumbnail, also deliver:

- `thumbnail.png`
- `../renders/final_with_thumbnail.mp4`

Delivery-target contract: align the content goal, audience, desired action, channel, content type, artifact mode, aspect ratio, canvas, and packaging before production. Aspect ratio alone is not enough. Use `references/delivery-target-and-qa-context.md`; explicit user requirements override defaults, and QA must receive a compact QA Target Card for each deliverable.

Use `.mareike-marketing/brand-profile.json` when it exists. If no project-local Mareike brand profile exists, use job-specific brand files, style notes, or approved direction. Use the bundled Vibeperform defaults only as fallback.

Bundled reusable assets:

- Vibeperform brand and production defaults: `references/vibeperform/`
- Mareike brand profile schema: `references/brand-profile-schema.md`
- Mareike brand apply script: `scripts/apply-brand-profile.mjs`
- Mareike init skill: `skills/mareike-marketing-init/`
- Director/cutter/critic production workflow: `references/director-cutter-workflow.md`
- Delivery-target and QA-context contract: `references/delivery-target-and-qa-context.md`
- Flexible visual composition rules: `references/visual-composition-rules.md`
- URL-scene reveal and Carter English TTS rules: `references/url-scenes-and-english-tts.md`
- HyperFrames caption-edit template: `assets/templates/hyperframes/vibeperform-caption-edit/`
- Visual preview PNGs for cards and overlays: `assets/template-previews/`
- Companion thumbnail skill: `skills/mareike-marketing-video-thumbnail/`

## Tools

Companion skills:

- `hyperframes` for composition architecture, render-safe HTML, captions, layout, and data attributes.
- `hyperframes-cli` for init, lint, validate, inspect, preview, and render.
- `gsap` for deterministic paused animation timelines.
- `hyperframes-media` or available media helpers for transcription, TTS, and background removal when needed.
- Bundled `skills/mareike-marketing-video-thumbnail` or the configured thumbnail script when social cover creation and frame-0 integration are requested.

Runtime tools:

- Node.js and `npx hyperframes`.
- `ffmpeg` and `ffprobe`.
- Python 3 with Pillow for thumbnail dimension checks.
- Optional German TTS helper: `tools/piper/generate-thorsten-high.sh` when German spoken audio is needed and no original audio exists.
- Preferred English TTS helper: `scripts/generate-carter-english.mjs`, using Carter VibeVoice and automatically downloading missing GGUF models.

Input processes:

- Open every new job with a short Mareike alignment conversation. Reflect the inferred goal, audience, channel/content type, and desired action; ask at most three material questions and wait for alignment before production unless the user explicitly requests best-judgment execution.
- Make the Delivery Target the first director decision. Infer already-explicit fields, resolve material conflicts before cutter work, and record one target per deliverable in `08_director-playbook.md`. Do not invent material scope such as carousel length, video duration, paid/organic placement, or packaging.
- If `.mareike-marketing/brand-profile.json` is missing and the user wants a new brand style, run or recommend `mareike-marketing-init` before production.
- Run the director/cutter/critic workflow when the job needs creative direction, section work, reviews, final fusion, or final publishable-output acceptance.
- Generate a word-level transcript when the user provides only a raw video take.
- Group captions into short mobile-readable lines.
- Scan supporting context assets when provided, such as images, URLs, HTML, screenshots, PDFs, diagrams, and short text snippets.
- Classify every video input by semantic role (`raw-video`, `screen-recording`, or `rendered-output`) before assigning it to a spoken beat.
- Inspect the HyperFrames composition before rendering.
- When thumbnail packaging is required, integrate the thumbnail as video frame 0, not only as MP4 cover art.

## Mareike Brand Setup

Use `skills/mareike-marketing-init/` when a project needs initial styling. Mareike must not require a brandbook. It can create a project-local style system from exact colors, color names, mood words, screenshots, logos, a website, brand notes, or a plain user description.

Project-local brand files live in `.mareike-marketing/`:

- `brand-profile.json`: approved editable profile.
- `brand-profile.normalized.json`: deterministic normalized output from the script.
- `brand.generated.css`: generated CSS variables for HyperFrames templates.
- `brand-context.md`: audience, tone, CTA, claim, and visual guidance.
- `brand-source-report.md`: evidence, assumptions, confidence, and open questions.
- `style-preview.html`: first approval surface for colors, cards, captions, and CTA.

When a project brand profile exists, generate `brand.generated.css` in every copied HyperFrames job template before `build-data.mjs`:

```bash
MAREIKE_MARKETING_SKILL_DIR="${MAREIKE_MARKETING_SKILL_DIR:-${CONTENT_GENERATOR_SKILL_DIR:-/path/to/mareike-marketing-content-generator}}"

node "$MAREIKE_MARKETING_SKILL_DIR/scripts/apply-brand-profile.mjs" \
  --profile ../.mareike-marketing/brand-profile.json \
  --out brand.generated.css \
  --config edit-config.json
```

If the user gives only mood words or rough colors, Mareike should synthesize 2-3 style directions, generate `style-preview.html`, and ask for approval before treating the profile as final. If the user gives exact color anchors, preserve them unless contrast or mobile readability fails.

## German TTS Script Preparation

Use German TTS as a tool option when the job has German text that needs spoken audio and no original audio for that text, or when the user explicitly asks for German TTS. When using a German-only TTS voice such as Thorsten, prepare a dedicated spoken script instead of forcing the visual or canonical copy to change. Store it in the job source folder when possible, for example `source/voiceover-thorsten-de.txt`.

- Translate English marketing terms to natural German wherever practical for spoken audio.
- Keep canonical brand names, domains, product names, and approved campaign copy unchanged on screen unless the user explicitly wants visual copy changed.
- For unavoidable English words, write a German phonetic approximation in the spoken script. Example: keep `Goodbean Coffee` or `goodbean.coffee` visually, but speak it as `Guddbien - Kofi`.
- Record the chosen spoken pronunciation in `08_director-playbook.md` so rerenders and revisions stay consistent.
- After changing spoken text, generate a short TTS pass, check the exact duration with `ffprobe`, update the HyperFrames audio `data-duration`, and rerender the affected outputs.
- Do not replace usable original audio with German TTS unless the user asks for a voiceover replacement or the director documents that the original audio is unusable.
- If using the bundled Piper helper, confirm the local Piper binary and `de_DE-thorsten-high.onnx` voice model exist first; the large ONNX model is a local dependency, not a guaranteed checked-in asset.

## English TTS

When an English job needs synthetic narration, use Carter VibeVoice by default. Run `scripts/generate-carter-english.mjs`; it uses `vibevoice-realtime-0.5b-q4_k.gguf` with `vibevoice-voice-en-Carter_man.gguf` and downloads either file from `cstr/vibevoice-realtime-0.5b-GGUF` when missing. Use 10 steps for a short pronunciation/timing test and 20 for final narration. Do not silently fall back to a system voice if Carter or CrispASR fails; report the issue and get explicit user approval for another voice. Follow `references/url-scenes-and-english-tts.md` for commands and audio acceptance.

## Director-Led Production

Use `references/director-cutter-workflow.md` as the operating model for non-trivial jobs. This workflow defines the director, cutter, critic, director-owned playbook, section task contract, director review artifact, critic acceptance report, hard QA rules, and final fusion gate.

Before the director starts initial planning, ingest the essential director notes in `references/director-cutter-workflow.md`; apply them to the hook, problem framing, audience identity, transformation, and first-step CTA.

Roles:

- The director owns the project, source notes, concept, script, message structure, section map, visual strategy, thumbnail strategy, QA rules, approvals, and final decision.
- The cutter executes only director-approved section briefs using HyperFrames, the bundled template, visual snippets, captions, render tooling, and thumbnail tooling.
- The cutter must not change the script, hook, concept, section order, claims, or visual purpose without a revised director task.
- In Codex, run the critic as a separate subagent with `fork_context: false` or omitted, so it starts with only the critic prompt instead of the director/cutter thread history. Give the critic a minimal critic session packet: QA Target Card, deliverable paths, expected format, frame evidence paths, logs or sampled screenshots, and the critic checklist.
- Give the critic the compact goal/channel/content-type context it needs to judge target fit. Do not give it the full director playbook, section tasks, script rationale, creative development, prior revision history, or director approval notes before the first critic pass.
- The critic independently inspects the final deliverables for obvious publish blockers such as missing required thumbnail, wrong frame 0 when thumbnail packaging applies, broken assets, random/off-canvas tiles, unreadable text, bad safe-zone collisions, blank frames, wrong approved dimensions, or shifted/missing audio.
- The critic does not rewrite the concept or script. If the critic finds a core publish blocker, the director turns it into a focused cutter revision; only non-blocking concerns may receive a documented director override.
- The critic sends feedback to the director, not directly to the cutter. The director owns triage, override decisions, and revised cutter tasks.

Required workflow artifacts for persistent project folders:

- `08_director-playbook.md`: Delivery Target, source material review, director notes, concept, script, section map, visual evidence map, caption strategy, thumbnail strategy, applicable German or Carter English TTS option, QA rules, and approval state.
- `09_section-tasks.md`: formal cutter task contract for each section, including script beat, message purpose, timing, source inputs, required visuals, forbidden changes, QA gates, and expected output.
- `10_director-review.md`: review record for every section and final fusion, with decision, message check, script check, visual QA, technical QA, and required revisions.
- `11_critic-report.md`: final-output acceptance record from the fresh critic session, with the received QA Target Card, Target Alignment Check, reviewed files, verdict, applicable format/package checks, layout sanity checks, asset/caption checks, audio/duration checks, and blocking defects.

Hard workflow QA rules:

- Do not start cutter execution or final QA without an aligned Delivery Target. QA must test the stated goal, channel, content type, artifact mode, and approved format—not a fixed default.
- No added visual may overlap another added visual unless the director explicitly approves and documents the exception.
- No caption may collide with an added visual, face, product, proof detail, CTA, or platform UI safe zone.
- No visual insert is allowed without a clear message purpose tied to a script beat.
- Captions are text-only by default; a large backing panel requires explicit user, brand, or readability justification.
- Two to four peer steps use one equal-width row across the usable screen width; the column count follows the number of visible steps.
- A reference to the original or raw recording must show the actual `raw-video`, never a screen recording or rendered output used as a substitute.
- When the speaker should stay visible while raw footage is demonstrated, use a short moving `raw-video` inset at roughly 25-35% frame width and inspect its start, middle, and end frames.
- Every section must map to a script beat in the director playbook.
- Final fusion may use only director-approved sections.
- Visual inspection is required for every section and final output; command-line validation alone is not enough.
- Every element that animates into a slide must start at `opacity: 0` and hidden visibility before the slide can paint. Set this in CSS and synchronously with GSAP before registering or seeking the timeline; never rely only on a delayed `from()` or `fromTo()` start state.
- Inspect the exact cut frame, adjacent frames, first reveal, and settled state for every scene transition; evenly spaced HyperFrames samples can miss a one-frame completed-layout flash.
- The final deliverable may not be returned as publishable until the critic has passed every required target artifact, approved-dimension layout sanity, asset loading, applicable audio/duration checks, and—when video thumbnail packaging applies—`thumbnail.png`, `../renders/final_with_thumbnail.mp4`, and frame-0/frame-1 evidence.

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
2. Use `.mareike-marketing/brand-profile.json` and `.mareike-marketing/brand-context.md` when present.
3. Use job-specific brand/style/source files when provided.
4. Use `references/vibeperform/` for Vibeperform defaults.
5. Use a clean generic short-form style only when the user clearly does not want Vibeperform styling.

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

Read `references/visual-composition-rules.md` before choosing captions, peer cards, source footage, or picture-in-picture. Its rules are semantic and layout-driven: derive timing, filenames, and placement from the current material instead of copying a previous job.

Supported insert sources:

- Local images: PNG, JPG, WebP, SVG.
- URLs: capture the page to a local screenshot before final render.
- HTML: capture trusted local HTML to a local PNG by default; iframe only for trusted, static, local iteration.
- Screenshots, diagrams, PDFs converted to images, short text snippets, and simple data points.

Visual planning rubric:

1. What is being explained in this audio segment?
2. Which part is best shown graphically instead of only captioned?
3. Which provided asset supports or proves that point?
4. What semantic role does that asset have: `raw-video`, `screen-recording`, `rendered-output`, `process-structure`, or `style-proof`?
5. Should this beat use raw footage, talking-head plus overlay, moving source inset, image proof, URL card, page screenshot, HTML capture, comparison, or abstract explainer animation?
6. What text or detail must remain readable at the approved output dimensions and intended viewing size?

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
MAREIKE_MARKETING_SKILL_DIR="${MAREIKE_MARKETING_SKILL_DIR:-${CONTENT_GENERATOR_SKILL_DIR:-/path/to/mareike-marketing-content-generator}}"
TEMPLATE_DIR="${MAREIKE_MARKETING_SKILL_DIR}/assets/templates/hyperframes/vibeperform-caption-edit"

cp "$TEMPLATE_DIR/index.html" .
cp "$TEMPLATE_DIR/styles.css" .
cp "$TEMPLATE_DIR/caption-engine.js" .
cp "$TEMPLATE_DIR/snippet-layers.js" .
cp "$TEMPLATE_DIR/build-data.mjs" .
cp "$TEMPLATE_DIR/caption-overrides.json" .
cp "$TEMPLATE_DIR/brand.generated.css" .
```

Use `caption-groups.example.json` and `edit-config.example.json` as shape references only; generate job-specific `caption-groups.json` and `edit-config.json`.

If a Mareike project brand profile exists, generate `brand.generated.css` and patch `edit-config.json` before running `build-data.mjs`.

For premium gradient cards and abstract backgrounds, read `references/vibeperform/premium-gradient-rules.md` and `assets/templates/hyperframes/vibeperform-caption-edit/premium-gradient-template-spec.md` before configuring those layers.

For visual storytelling inserts, use the layer types documented in `assets/templates/hyperframes/vibeperform-caption-edit/README.md`. Keep `index.html`, `styles.css`, `caption-engine.js`, and `snippet-layers.js` stable; express job-specific insert choices through `edit-config.json`.

## Intake Paths

### Prepared Workflow

Use this path when the user provides storyboard, asset-intake notes, transcript, normalized footage, brand guidance, or reusable templates.

Accept any available project files, including:

- `08_director-playbook.md`
- `09_section-tasks.md`
- `10_director-review.md`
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
- Semantic role: `raw-video`, `screen-recording`, `rendered-output`, `process-structure`, or `style-proof`.
- Intended role: `proof`, `context`, `definition`, `step`, `comparison`, or `cta`.
- The spoken segment or storyboard beat it supports.
- Whether it needs capture, conversion, cropping, redaction, or simplification before render.

### Single Take Workflow

Use this path when the user provides one raw vertical or horizontal video and asks for an Instagram-ready cut.

1. Inspect the video for aspect ratio, duration, audio presence, face placement, screen content, and obvious unusable sections.
2. Transcribe the audio and create word-level timings.
3. Act as director: derive the notes, concept, script, section map, visual strategy, and QA rules before cutter execution.
4. Find the strongest hook moment and place it in the first 1.5 seconds.
5. Remove dead air, false starts, long pauses, duplicated phrasing, and weak openings while preserving meaning.
6. Build a concise edit with punch-ins, caption emphasis, proof moments, and callouts only where they support comprehension.
7. Render a 1080x1920 vertical video, create `thumbnail.png`, integrate it as frame 0, and return `../renders/final_with_thumbnail.mp4`.

If the source is horizontal, crop or reframe around the subject and important screen details. If the source contains screen recordings, zoom only enough to make mobile details readable. For single-take edits, use the project-local Mareike brand profile first. Use `references/vibeperform/brandbook.md`, `references/vibeperform/content-context.md`, and `references/vibeperform/raw-video-audio-polish-rules.md` only as fallback defaults.

## Production Process

### 1. Plan

For non-trivial jobs, first read `references/director-cutter-workflow.md` and create or update `08_director-playbook.md`, `09_section-tasks.md`, `10_director-review.md`, and `11_critic-report.md` as the job reaches final acceptance. The old `08_content-edit-plan.md` may still be created for compatibility, but the director playbook is the source of truth for script, concept, section structure, and approval state.

Before building, determine:

- Confirm that the short Mareike target-alignment conversation is complete, or record that the user explicitly requested best-judgment execution.
- Delivery Target: content goal, audience, desired action, channel, content type, artifact mode, aspect ratio/canvas, duration, audio/caption expectations, packaging, safe zones, and success checks.
- Hook and first-frame strategy.
- Final duration and cut structure.
- Spoken-audio structure: hook, setup, explanation beats, proof beats, and close.
- Caption language, grouping, safe zones, and emphasis words.
- Media map, track map, and audio timing.
- Visual evidence map from provided context assets.
- Beat-by-beat storyboard with timing, captions, raw-footage sections, overlays, graphical inserts, transitions, and SFX intent.
- Overlay, callout, punch-in, transition, or background-removal needs.
- Thumbnail source frame/time, text, and accent words.
- Render target: derive it from the aligned Delivery Target. Default to 1080x1080 for a square feed post/carousel item, 1080x1920 at 30 fps for vertical social video, and 1920x1080 at 30 fps for YouTube or a general 16:9 marketing video only when those profiles match the requested content type.
- Which sections are approved for cutter execution.

Write `08_director-playbook.md` when the job has a persistent project folder. Include the Delivery Target first, then source material reviewed, director notes, message concept, approved script, section map, visual evidence map, caption plan, effects, render settings, thumbnail plan, output paths, QA rules, and publishing notes. If local workflow compatibility requires it, also write `08_content-edit-plan.md` as an execution summary derived from the playbook.

Write `09_section-tasks.md` before cutter execution. Each section task must map to a script beat and include approval state, message purpose, source inputs, timing range, required visuals, forbidden changes, QA gates, and expected cutter output.

If supporting context assets exist, include a `Visual Evidence Map` or `Visual Inserts` section in `08_director-playbook.md` with:

- Source path or URL.
- Asset type: `image`, `url`, `html`, `screenshot`, `diagram`, `data`, or `text`.
- Role: `proof`, `context`, `definition`, `step`, `comparison`, or `cta`.
- Timing range tied to the audio.
- Selected layer type or a note that a custom HyperFrames scene is required.
- Safe-zone, caption-overlap, and mobile-readability notes.

When the edit needs cards or visual inserts, review `assets/template-previews/remaining-templates-overview.png` and the matching individual preview PNGs before selecting snippet layers.

### 2. Build

Build as the cutter only after a section has an approved task in `09_section-tasks.md`. If the implementation needs to change script, concept, section order, claims, visual purpose, or unapproved overlaps, stop and return the issue to the director instead of silently changing the creative plan.

- Use HTML as the source of truth.
- Use a root composition with `data-composition-id`, `data-start="0"`, the Delivery Target's approved `data-width` and `data-height`, and correct `data-duration`.
- Use muted video elements plus separate audio elements when separate timing control is needed.
- Use `data-track-index` so same-track clips do not overlap.
- Use CSS `z-index` for visual layering.
- Build the most visible layout state before adding animation.
- For custom URL-derived scenes, pre-hide every entrance target in static CSS, synchronously set its hidden GSAP start state, and only then expose the prepared scene. Read `references/url-scenes-and-english-tts.md` before building.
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

If `.mareike-marketing/brand-profile.json` exists, generate the brand CSS before lint, inspect, or render:

```bash
node "$MAREIKE_MARKETING_SKILL_DIR/scripts/apply-brand-profile.mjs" \
  --profile ../.mareike-marketing/brand-profile.json \
  --out brand.generated.css \
  --config edit-config.json
```

Build the wrapper before lint, inspect, or render:

```bash
node build-data.mjs --captions caption-groups.json --config edit-config.json --output data.generated.js
```

### 3. Edit

- Make the first 1.5 seconds visually and verbally clear.
- Keep captions text-only by default (`caption.panel` omitted or `false`). Enable a large panel only when the director records the reason.
- Render 2-4 peer cards as one adaptive equal-width row across the usable width; do not preserve empty fourth columns or undersized fixed cards.
- Select video inserts by semantic role. For an original/raw-video beat, use the actual raw recording and keep the speaker visible with a small moving inset when both views matter.
- Keep captions short and readable for the target channel; apply Instagram UI safe zones only to Instagram/vertical-social targets.
- Use 2 to 4 words per caption line. Never show more than 4 words on one caption line.
- Emphasize only important words, such as product names, proof terms, outcomes, or concept-specific vocabulary.
- Preserve faces, gestures, proof visuals, and the natural intent of the source.
- Use cuts and motion to support meaning, not decoration.
- Use graphical or animated inserts only when they make the spoken explanation clearer, more concrete, or easier to trust.
- For each insert, decide whether the beat should show talking-head footage only, talking-head plus overlay, full graphical insert, screenshot/page proof, or abstract explainer animation.
- Do not add an insert unless it has a message purpose tied to a script beat in the director playbook.
- Do not let added visuals overlap each other unless the director explicitly approved the exception.
- Do not let captions collide with inserts, faces, products, proof details, CTAs, or platform UI safe zones.
- Keep inserted page text, URL cards, labels, and diagrams large enough for the intended target viewing size. Prefer one short label over multiple small labels.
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

### 5. Director Review And Fusion

After each section render or meaningful section update, review it as the director and update `10_director-review.md`.

Approve a section only if:

- It matches the Delivery Target's goal, channel, content type, artifact mode, format, and success checks.
- It transports the intended message beat.
- It follows the director-owned script and section task.
- It has no unapproved added-visual overlap.
- Captions do not collide with visuals, faces, products, proof details, CTAs, or safe zones.
- Every insert has a clear purpose tied to the script beat.
- Target-format readability and technical validation pass.

If any check fails, mark the section `revision-required` and give the cutter a specific revision task. Final fusion is allowed only after every section in the director playbook has a director review decision of `approved`.

### 6. Thumbnail

After rendering, create and integrate the thumbnail when the user requests one or the target social workflow requires it. Skip this section for a plain landscape promo unless a cover/frame-0 package is part of the brief.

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
CONTENT_GENERATOR_SKILL_DIR="${CONTENT_GENERATOR_SKILL_DIR:-/path/to/mareike-marketing-content-generator}"
VIDEO_THUMBNAIL_SCRIPT="${VIDEO_THUMBNAIL_SCRIPT:-$CONTENT_GENERATOR_SKILL_DIR/skills/mareike-marketing-video-thumbnail/scripts/create_thumbnail.py}"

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

### 7. Critic Acceptance

After every Delivery Target artifact and its evidence exist—and, for video thumbnail packaging, after `thumbnail.png`, `../renders/final_with_thumbnail.mp4`, and frame-0/frame-1 evidence exist—start a fresh critic subagent in Codex with `fork_context: false` or omitted. The director should give that critic only the QA Target Card and minimal evidence packet, then ask it to update `11_critic-report.md` or return a report the director copies there.

The critic session packet should include only:

- The QA Target Card from `references/delivery-target-and-qa-context.md`.
- Paths to every required target artifact, metadata, logs, sampled previews, and transition/sequence evidence; for video this includes `../renders/final.mp4` and, when applicable, `thumbnail.png`, `../renders/final_with_thumbnail.mp4`, and frame-0/frame-1 evidence.
- Expected output requirements: content goal, channel/content-type behavior, approved dimensions/aspect ratio, readable text and inserts at the intended viewing size, plus applicable duration/audio and packaging requirements. Mark video-only checks `not applicable` for static artifacts.
- The critic checklist from this section.

Do not include the full director playbook, section tasks, script rationale, creative concept notes, prior revision history, or approval state in the first critic pass. The QA Target Card is the allowed goal context. If the critic flags something beyond that card, the director can resolve it after receiving the report.

The critic pass is a blunt final-output check, not a creative rewrite. It should catch the issues a viewer or uploader would notice immediately:

- Missing, unreadable, wrong-size, or visually broken `thumbnail.png` when a thumbnail is required.
- When thumbnail packaging applies, frame 0 is not the thumbnail or frame 1 is not already the real video.
- When thumbnail packaging applies, `../renders/final_with_thumbnail.mp4` is missing, wrong size, longer than intended, silent, or audio-shifted.
- Tiles, cards, callouts, stickers, screenshots, or captions appear in random positions, off-canvas, clipped, duplicated, or detached from their intended beat.
- Any major text, face, product, proof detail, CTA, or platform-safe-zone element is blocked by another layer.
- Remote assets, HTML captures, images, or snippets failed to load and render as blank, placeholder, or broken content.
- Primary text is too small, too dense, or unreadable at the approved output dimensions and intended viewing size.
- Captions use an unapproved generic backing panel instead of the text-only default.
- Two to four peer cards leave empty columns, use inconsistent widths, or fail to use the horizontal safe width.
- A spoken reference to an original/raw recording shows a screen recording, rendered output, frozen image, or unrelated asset.
- A moving source inset fails its start/middle/end samples, covers the speaker, or collides with captions or safe zones.
- Blank frames, frozen sections, flashing mistakes, a completed slide visible before its entrance sequence, wrong crops, or unexpected black bars are visible.

`11_critic-report.md` must include:

- `QA Target Card`: repeat the received content goal, audience, desired action, channel, content type, artifact mode, format, duration, audio/caption expectations, packaging, safe zones, and success checks.
- `Target Alignment Check`: judge whether the artifact fulfills the stated goal and is appropriate for the stated channel/content type; mark irrelevant profile checks `not applicable`.
- `Reviewed Deliverables`: exact paths for every required target artifact, metadata/logs, sampled previews, and any applicable thumbnail or frame evidence.
- `Context Received`: confirm the critic received the QA Target Card plus the minimal evidence packet, or list any extra context that was provided.
- `Verdict`: `passed`, `revision-required`, or `blocked`.
- `Blocking Defects`: concrete defects with file/path, timestamp or frame, and expected correction.
- `Thumbnail And Frame-0 Check`: record `not applicable` when no video thumbnail package is required; otherwise check thumbnail dimensions, frame 0, frame 1, and publishable output path.
- `Layout Sanity Check`: visible placement of captions, tiles, inserts, faces, proof details, and CTA.
- `Asset And Caption Check`: missing assets, broken captures, caption collisions, readability, and safe zones.
- `Audio And Duration Check`: dimensions, duration/frame count, audio presence, and audio sync.
- `Routing`: whether the issue goes back to the cutter as an execution fix or to the director as a creative decision.

The critic returns `11_critic-report.md` to the director. If the critic verdict is `revision-required` or `blocked`, do not return the output as publishable. The director must convert core publish blockers into a focused cutter revision task; only non-blocking concerns may receive a documented override in `10_director-review.md` before final delivery.

## Verification

Before returning the job:

- Confirm the critic received the QA Target Card and passed the Target Alignment Check.
- Confirm every section used in final fusion is director-approved in `10_director-review.md`.
- Confirm `11_critic-report.md` exists and has a `passed` verdict, or a director-documented override for a non-blocking concern.
- Confirm every required target artifact exists and matches the approved dimensions, aspect ratio, artifact mode, and ordering/packaging rules.
- When thumbnail packaging applies, confirm `thumbnail.png` matches the approved output dimensions, frame 0 is the thumbnail, frame 1 is already the actual video, and `../renders/final_with_thumbnail.mp4` preserves the approved dimensions.
- Confirm duration and frame count did not grow during any packaging step.
- When audio applies, confirm it is present, complete, synchronized, and not shifted.
- Inspect the composition or output visually for target-format readability, applicable platform safe zones, and caption placement.
- Inspect every visual insert frame for missing assets, remote-load failures, readable text, caption overlap, and alignment with the spoken segment.

## Stop Conditions

- Stop and ask for the source video if no usable footage or media file was provided.
- If no project brand exists and styling matters, use `mareike-marketing-init` to synthesize a style from the user's rough description instead of blocking on a brandbook.
- Stop and ask for inspection if the final composition cannot be inspected visually.
