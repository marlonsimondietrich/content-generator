# Mareike Marketing Skill

Mareike Marketing creates branded short-form videos from prepared assets or a single raw video take. The package includes:

- `mareike-marketing-content-generator`: director-led Reel/Short/TikTok production with HyperFrames, captions, overlays, thumbnail integration, low-context critic acceptance, and `final_with_thumbnail.mp4`.
- `mareike-marketing-init`: project setup for brand styling from a brandbook, website, logo, screenshot, exact colors, mood words, or a plain user description.
- `mareike-marketing-video-thumbnail`: bundled thumbnail helper for social cover images.

Vibeperform remains the bundled fallback brand. New projects should run Mareike init first when they need their own colors, typography, tone, caption styling, cards, and CTA.

The content generator also includes a delivery-target contract for goal-aware QA, flexible composition defaults, flash-free URL-scene entrances, and Carter VibeVoice as the preferred English TTS voice with automatic model download.

## Installation

### Codex Local Install

Install the content generator from a local checkout:

```bash
mkdir -p ~/.codex/skills
cp -R content-generator ~/.codex/skills/mareike-marketing-content-generator
cp -R content-generator/skills/mareike-marketing-init ~/.codex/skills/mareike-marketing-init
cp -R content-generator/skills/mareike-marketing-video-thumbnail ~/.codex/skills/mareike-marketing-video-thumbnail
```

If installing from GitHub with the system skill installer, install the repo root with the destination name `mareike-marketing-content-generator`, then install the nested init and thumbnail skill paths:

```bash
python3 ~/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py \
  --repo marlonsimondietrich/content-generator \
  --path . \
  --name mareike-marketing-content-generator

python3 ~/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py \
  --repo marlonsimondietrich/content-generator \
  --path skills/mareike-marketing-init \
  --path skills/mareike-marketing-video-thumbnail
```

After install, the skills are available on the next Codex turn.

### Project-Local Install

Install for one project:

```bash
mkdir -p .agents/skills
cp -R content-generator .agents/skills/mareike-marketing-content-generator
cp -R content-generator/skills/mareike-marketing-init .agents/skills/mareike-marketing-init
cp -R content-generator/skills/mareike-marketing-video-thumbnail .agents/skills/mareike-marketing-video-thumbnail
```

## First-Run Brand Setup

Run:

```text
Use $mareike-marketing-init to create a brand profile from my colors, mood, website, or brand notes and generate a style preview.
```

Mareike init must not require a formal brandbook. It accepts:

- Exact colors such as `#0F766E`, `dark green`, `cream`, or `black and gold`.
- Mood words such as `warm`, `premium`, `bold`, `trustworthy`, `minimal`, `local`, or `not corporate`.
- Brand name, offer, audience, CTA, and words to avoid.
- Website URL, logo, screenshot, PDF, Markdown brand notes, or pasted copy.

It creates project-local files:

```text
.mareike-marketing/
  brand-profile.json
  brand-profile.normalized.json
  brand.generated.css
  brand-context.md
  brand-source-report.md
  style-preview.html
```

`style-preview.html` is the first approval surface. It shows how the selected colors, caption style, cards, and CTA will feel before a video is produced.

## Video Production

Run:

```text
Use $mareike-marketing-content-generator to run the director-led workflow with low-context final critic acceptance and turn my raw take or prepared assets into a branded vertical video with captions, thumbnail, and final_with_thumbnail.mp4.
```

For a website-derived landscape promo, request the URL and format explicitly, for example: `Turn https://example.com into a 16:9 advertising video with calm entrance animations and English narration.`

At intake, Mareike first has a short conversation with the user: she reflects the proposed goal, audience, channel/content type, and desired action, then asks at most three material questions. After alignment, the director records the Delivery Target. Each deliverable gets its own compact QA Target Card, so a square Instagram carousel, a 9:16 Reel, and a 16:9 YouTube/marketing video are each reviewed against their own purpose and delivery requirements.

The content generator uses this precedence:

1. Current user instructions.
2. `.mareike-marketing/brand-profile.json` and `.mareike-marketing/brand-context.md`.
3. Job-specific brand/style/source files.
4. Bundled Vibeperform defaults in `references/vibeperform/`.
5. Clean generic short-form styling.

For English synthetic narration, use `scripts/generate-carter-english.mjs`. It downloads missing Carter/base GGUF files from `cstr/vibevoice-realtime-0.5b-GGUF` before generation. For custom URL-derived scenes, every animated entrance element must be hidden before the first paint; see `references/url-scenes-and-english-tts.md`.

## Outputs

Typical production outputs:

- `08_director-playbook.md`
- `09_section-tasks.md`
- `10_director-review.md`
- `11_critic-report.md`
- HyperFrames job files
- `caption-groups.json`
- `edit-config.json`
- `brand.generated.css`
- `data.generated.js`
- `../renders/final.mp4` for video or animated targets
- `../renders/final.png` or ordered `../renders/carousel/slide-XX.png` files for static targets
- `thumbnail.png` when a cover is requested or required by the target social workflow
- `../renders/final_with_thumbnail.mp4` and frame-0/frame-1 evidence when thumbnail packaging applies

## Validation

For template changes, use the packaged validation loop:

```bash
rm -rf /tmp/mareike-hf-test
mkdir -p /tmp/mareike-hf-test
cp assets/templates/hyperframes/vibeperform-caption-edit/* /tmp/mareike-hf-test/
cd /tmp/mareike-hf-test
ffmpeg -y \
  -f lavfi -i color=c=black:s=1080x1920:r=30 \
  -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=48000 \
  -t 11 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac \
  source_hf.mp4
node build-data.mjs --captions caption-groups.example.json --config edit-config.example.json --output data.generated.js
npx hyperframes lint .
npx hyperframes validate . --timeout 5000
npx hyperframes inspect . --samples 8
```

For brand setup, run:

```bash
node scripts/apply-brand-profile.mjs \
  --profile .mareike-marketing/brand-profile.json \
  --out .mareike-marketing/brand.generated.css \
  --preview .mareike-marketing/style-preview.html \
  --write-profile .mareike-marketing/brand-profile.normalized.json
```

Then inspect `.mareike-marketing/style-preview.html`.
