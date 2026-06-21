# Content Generator Skill

Create Instagram-ready short-form videos from prepared assets or a single raw video take. The skill builds a HyperFrames composition, renders a vertical video, creates a social thumbnail, and integrates that thumbnail as the first video frame for upload-ready publishing.

Use it for Reels, Shorts, TikToks, captioned talking-head clips, demo clips, and social edits that need a polished `final_with_thumbnail.mp4`.

The package includes Vibeperform brand and production defaults, so Vibeperform-style edits work even when the caller only provides source footage.

## Requirements

Companion skills:

- `hyperframes`
- `hyperframes-cli`
- `gsap`
- `hyperframes-media` or available media helpers for transcription and background removal
- Bundled `skills/video-thumbnail`

Runtime tools expected during production:

- Node.js and `npx hyperframes`
- `ffmpeg` and `ffprobe`
- Python 3 with Pillow for thumbnail dimension checks

Optional project inputs:

- A single raw vertical or horizontal video take
- Storyboard or edit notes
- Asset-intake notes
- Normalized footage
- Word-level transcript
- Brand or style guidance
- Social caption workflow notes
- Bundled HyperFrames template in `assets/templates/hyperframes/vibeperform-caption-edit/`
- Packaged visual preview PNGs in `assets/template-previews/`
- Bundled thumbnail skill in `skills/video-thumbnail/`
- Bundled Vibeperform defaults in `references/vibeperform/`

When only one raw video is provided, the skill transcribes it, finds the hook, cuts dead air, creates mobile captions, adds useful punch-ins or callouts, renders 1080x1920, creates `thumbnail.png`, and delivers `../renders/final_with_thumbnail.mp4`.

## Bundled Vibeperform Defaults

The default Vibeperform reference pack lives in `references/vibeperform/`:

- `brandbook.md`
- `content-context.md`
- `social-caption-workflow.md`
- `visual-caption-rules.md`
- `premium-gradient-rules.md`
- `raw-video-audio-polish-rules.md`

Current-job instructions and provided brand files override these defaults. If no alternative brand is supplied, use these files for Vibeperform positioning, tone, colors, caption conventions, visual motion rules, and audio polish.

## Visual Template Previews

The skill includes PNG previews for reusable overlay and card options in `assets/template-previews/`. Use these to visually compare options before applying snippets during an edit.

Included previews:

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

## Bundled Template

The reusable HyperFrames implementation lives in `assets/templates/hyperframes/vibeperform-caption-edit/`.

Included files:

- `index.html`
- `styles.css`
- `caption-engine.js`
- `snippet-layers.js`
- `build-data.mjs`
- `caption-overrides.json`
- `caption-groups.example.json`
- `edit-config.example.json`
- `premium-gradient-template-spec.md`
- `README.md`

For each edit job, copy the template files into the job `hyperframes/` directory, generate job-specific `caption-groups.json` and `edit-config.json`, then run `node build-data.mjs --captions caption-groups.json --config edit-config.json --output data.generated.js`.

## Bundled Thumbnail Skill

The required thumbnail workflow is included in `skills/video-thumbnail/`. Use `skills/video-thumbnail/scripts/create_thumbnail.py` to create `thumbnail.png` before integrating it as frame 0 of `../renders/final_with_thumbnail.mp4`.

## Expected Outputs

The production run should create or update:

- `08_content-edit-plan.md` when the job has a persistent project folder
- HyperFrames project files in the job `hyperframes/` directory
- `caption-groups.json`
- `edit-config.json`
- `data.generated.js`
- `thumbnail.png`
- `../renders/final.mp4`
- `../renders/final_with_thumbnail.mp4`
- `../checks/render.log`
- `../checks/with-thumbnail-frame0.png`
- `../checks/with-thumbnail-frame1.png`

`../renders/final.mp4` is the direct HyperFrames render. `../renders/final_with_thumbnail.mp4` is the publishable file with `thumbnail.png` integrated as frame 0.

## Installation

### Claude Code

Install globally for your user:

```bash
mkdir -p ~/.claude/skills
cp -R content-generator ~/.claude/skills/content-generator
```

Install for one project:

```bash
mkdir -p .claude/skills
cp -R content-generator .claude/skills/content-generator
```

### OpenClaw

Install manually:

```bash
mkdir -p ~/.openclaw/skills
cp -R content-generator ~/.openclaw/skills/content-generator
```

If published to ClawHub later, users can install the indexed package with:

```bash
npx clawhub@latest install content-generator
```

### Codex And Local Agent Setups

Install inside a project:

```bash
mkdir -p .agents/skills
cp -R content-generator .agents/skills/content-generator
```

Or place it in the user-level skill directory supported by your Codex distribution, then map it through local workspace context such as `AGENTS.md` when required.

## Example Prompts

```text
$content-generator Turn this single raw take into an Instagram-ready Reel with captions, punch-ins, a thumbnail, and final_with_thumbnail.mp4.
```

```text
Use $content-generator to build the final Reel from the prepared storyboard, transcript, and validated assets.
```

```text
Use $content-generator to cut this screen-recording demo into a 1080x1920 Short with mobile-readable captions and a strong first frame.
```

## Publishing Notes

- Publish only the skill package files: `SKILL.md`, `README.md`, `agents/openai.yaml`, `references/vibeperform/`, `assets/templates/`, `assets/template-previews/`, `skills/video-thumbnail/`, and any future reusable scripts or references that are intentionally part of the skill.
- Do not commit job renders, generated media, check frames, local normalized footage, or copied template instances.
- If this folder becomes a standalone public repository, keep the `LICENSE` file with the published package.
