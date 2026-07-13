# Visual Composition And Evidence Rules

Use these rules during director planning, cutter execution, and critic acceptance. They turn recurring review feedback into flexible defaults instead of job-specific patches.

## Contents

1. Decision order
2. Caption default
3. Repeated-card layout
4. Semantic media selection
5. Moving source-video inset
6. Workflow contracts
7. Critic acceptance
8. Deterministic scene reveals

## 1. Decision Order

Apply visual decisions in this order:

1. Follow the user's explicit direction for the current job.
2. Identify the spoken beat and the exact evidence type it needs.
3. Preserve the main face, gesture, product, or proof detail.
4. Apply the project brand profile.
5. Use these defaults when no stronger direction conflicts.

Do not copy timestamps, positions, or asset filenames from an earlier job. Reuse the rule and choose new values from the current footage.

## 2. Caption Default

Use text-only captions by default:

- Set `caption.panel` to `false` or omit it.
- Use fill, dark stroke, and restrained shadow for readability.
- Keep 2-4 words per line and never exceed 4 words.
- Keep the caption stage clear of the main face, inserts, product details, CTA, and platform UI.
- Inspect frames over the brightest and busiest backgrounds. A raw color-contrast warning is not automatically a blocker when the rendered stroke makes the text clearly readable, but the director and critic must visually verify it.

Use a caption panel only when the user explicitly requests one, the approved brand system requires one, or sampled frames prove that text-only captions cannot remain readable. In that case set `caption.panel` to `true`, keep the panel tightly bound to the caption zone, and document the exception in the director playbook.

Do not add a large full-width translucent rectangle behind captions as a generic readability shortcut.

## 3. Repeated-Card Layout

For repeated peer items such as roles, steps, tools, platforms, or options:

- Show 2-4 items in one row across the full horizontal safe width.
- Give every peer card equal width and visual weight.
- Derive the column count from the actual item count; never reserve empty columns.
- Use approximately 54-62px outer margins on a 1080px canvas unless face placement requires a documented adjustment.
- Keep primary labels readable at mobile size. Prefer fewer words and larger type over smaller cards.
- For 5 or more items, split them into intentional sequential groups or rows. Do not compress five tiny cards into one row.
- Keep the row above the main eyes and mouth or move it to another safe region after inspecting the current frame.

The bundled `process-steps` layer sets `--vp-step-count` from the actual array length and supports 1-4 equal columns. Use a different scene structure for more than 4 items.

## 4. Semantic Media Selection

Classify every supplied media file before assigning visuals. Record one of these semantic roles in the Visual Evidence Map:

| Spoken intent | Required semantic role | Typical visual |
| --- | --- | --- |
| original video, raw take, recording, source | `raw-video` | actual camera/source footage |
| send, upload, choose recipient, enter prompt | `screen-recording` | app or browser handoff recording |
| result, finished video, output, delivered Reel | `rendered-output` | final render, result clip, or result screenshot |
| how it works, stages, roles | `process-structure` | steps, cards, or explainer sequence |
| style, look, filter, brand | `style-proof` | branded frame, style card, or before/after |

Rules:

- Match the semantic role to the spoken phrase, not merely to an available filename.
- Never substitute a screen recording when the audio explicitly references the original/raw video.
- Never show raw footage as proof of the finished result unless the audio is comparing before and after.
- When several assets share a role, select the one that most directly proves the current beat and remains readable on mobile.
- If the intended asset is missing, use a clearly labeled abstract explanation or ask for the asset; do not silently use the wrong media class.

## 5. Moving Source-Video Inset

Use a moving source-video inset when the audio references an original take and the current talking-head explanation should remain visible.

Default behavior:

- Use the actual local `raw-video` asset, not a screenshot and not a screen recording.
- Keep the main explaining video full-frame.
- Use an inset width of roughly 25-35% of the 1080px canvas.
- Prefer an upper corner and keep the inset above the caption zone.
- Select the corner after inspecting the current main-face position; do not cover eyes, mouth, gesture, proof, or CTA.
- Use a short moving segment, normally 3-6 seconds, aligned with the spoken reference.
- Add a restrained brand border and short fade. Do not add unrelated copy inside the inset.
- Sample the start, middle, and end of the inset to prove that it moves and remains collision-free.

Create a render-safe local composite before HyperFrames rendering:

```bash
node "$MAREIKE_MARKETING_SKILL_DIR/scripts/compose-video-inset.mjs" \
  --base source_hf.mp4 \
  --inset assets/raw/original-take.mp4 \
  --output source_composite.mp4 \
  --start 12.4 \
  --end 17.2 \
  --source-start 0 \
  --source-end 4.8 \
  --position top-right \
  --width 320
```

After visual inspection, use `--x` and `--y` together when the preset corner would cover the subject. Point `videoSrc` and `audioSrc` to the resulting local composite.

## 6. Workflow Contracts

The director playbook must record:

- semantic role for every video asset;
- spoken beat and intended proof purpose;
- selected visual mode: main footage, screen proof, moving source inset, rendered output, or abstract explainer;
- repeated-card item count and intended row behavior;
- caption panel state and any documented exception;
- safe-zone and face-preservation notes.

The cutter task must forbid silent substitution between `raw-video`, `screen-recording`, and `rendered-output`. It must also specify the evidence frames required for review.

## 7. Critic Acceptance

The fresh critic must block publication when any of these are true:

- A caption has a large generic background panel without explicit approval or documented readability need.
- Text-only captions are unreadable in sampled bright or busy frames.
- Two to four peer cards leave unused columns, use inconsistent widths, or are unnecessarily small instead of using the safe width.
- A spoken reference to the original/raw video shows a screen recording or unrelated asset.
- A moving inset is frozen, uses the wrong media class, covers the main face, collides with captions, or leaves the canvas.
- A proof asset is too small to understand on mobile.

Require sampled frames at the beginning, middle, and end of every moving inset and at least one representative frame for every repeated-card layout.

## 8. Deterministic Scene Reveals

For custom slides derived from URLs, websites, screenshots, or page copy, every element that animates into view must already be hidden before the slide can paint. Use static CSS plus a synchronous GSAP start-state setup before making the scene visible. A delayed `from()` or `fromTo()` is not sufficient because the completed layout can flash before its tween begins.

Inspect the frame before each cut, the exact cut frame, the first frame after it, the first reveal, and the settled state. Follow `url-scenes-and-english-tts.md` for the implementation pattern and transition-frame acceptance gate.
