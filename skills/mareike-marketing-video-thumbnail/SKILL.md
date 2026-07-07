---
name: mareike-marketing-video-thumbnail
description: Create bold Mareike Marketing social-video thumbnails or cover images from video files. Use when Codex needs to generate a thumbnail, cover frame, preview image, TikTok/Reels/Shorts cover, YouTube thumbnail, or still image with a text layer from a spoken video or rendered MP4; supports 9:16, 16:9, and square outputs with customizable font, text size, colors, and highlighted keywords.
---

# Mareike Marketing Video Thumbnail

## Overview

Create a thumbnail from a video by extracting a good frame, cropping it to the target social format, and adding a bold readable text layer. Default style matches the caption workflow: white heavy type, black stroke, hard shadow, and green highlights for key words.

Use the bundled script whenever possible:

```bash
VIDEO_THUMBNAIL_SKILL_DIR="${VIDEO_THUMBNAIL_SKILL_DIR:-skills/mareike-marketing-video-thumbnail}"

python3 "$VIDEO_THUMBNAIL_SKILL_DIR/scripts/create_thumbnail.py" \
  input.mp4 \
  --text "Dein Titel hier" \
  --accent-words "Titel,hier" \
  --time 2.2 \
  --output thumbnail.png
```

## Workflow

1. Inspect the video with `ffprobe` if duration, rotation, or dimensions are unknown.
2. Pick a representative timestamp. If the user does not specify one, choose a frame where the face/product/action is visible, usually between 10% and 35% of the duration.
3. Decide the target aspect ratio:
   - Reels, Shorts, TikTok cover: `--format portrait` (`1080x1920`)
   - YouTube thumbnail: `--format landscape` (`1280x720`)
   - Feed/grid preview: `--format square` (`1080x1080`)
4. Write short thumbnail text. Prefer 2-6 words. Do not use full subtitle sentences.
5. Mark 1-2 important words as green with `--accent-words`.
6. Generate the thumbnail.
7. Inspect the output image. Verify text is readable, not clipped, and does not cover the face/product unless intentional.

## Default Social 9:16 Style

Use this default for spoken social videos:

- Size: `1080x1920`
- Text position: lower-middle, above app UI safe area
- Font: `Arial Black` when available
- Fill: white `#ffffff`
- Stroke: near-black `#050505`
- Accent: green `#27e66b`
- Shadow: hard black offset plus soft blur
- Text case: preserve user-provided casing by default

Good title examples:

```text
Text automatisch einblenden
So machst du Captions
Der schnellste Video Trick
```

Avoid:

- Long transcript-like copy.
- More than two accent words.
- Thin fonts or low-contrast colors.
- Text at the very bottom where TikTok/Reels UI overlays it.

## Script Options

Core:

```bash
VIDEO_THUMBNAIL_SKILL_DIR="${VIDEO_THUMBNAIL_SKILL_DIR:-skills/mareike-marketing-video-thumbnail}"

python3 "$VIDEO_THUMBNAIL_SKILL_DIR/scripts/create_thumbnail.py" VIDEO \
  --text "TITLE" \
  --output thumbnail.png
```

Useful options:

| Option | Default | Notes |
| --- | --- | --- |
| `--time` | `2.0` | Timestamp in seconds for the frame |
| `--format` | `portrait` | `portrait`, `landscape`, or `square` |
| `--text` | filename stem | Thumbnail title |
| `--accent-words` | none | Comma-separated words rendered in accent color |
| `--font` | auto | Font file path; use `.ttf`, `.otf`, or `.ttc` |
| `--font-size` | auto | Starting font size |
| `--min-font-size` | `48` | Smallest allowed fitted size |
| `--fill` | `#ffffff` | Main text color |
| `--stroke` | `#050505` | Text outline and hard shadow |
| `--accent` | `#27e66b` | Highlight text color |
| `--position` | `lower` | `lower`, `center`, or `upper` |
| `--gradient` | `0.34` | Bottom darkening strength from `0` to `1` |
| `--quality` | `95` | JPEG/WebP quality |

Example with custom palette:

```bash
python3 "$VIDEO_THUMBNAIL_SKILL_DIR/scripts/create_thumbnail.py" input.mp4 \
  --text "So baust du Videos" \
  --accent-words "Videos" \
  --accent "#00f070" \
  --stroke "#000000" \
  --output cover.png
```

Example with custom font:

```bash
python3 "$VIDEO_THUMBNAIL_SKILL_DIR/scripts/create_thumbnail.py" input.mp4 \
  --text "Motion Video From Text" \
  --font "/System/Library/Fonts/Supplemental/Impact.ttf" \
  --accent-words "Text" \
  --output cover.jpg
```

## Quality Checks

After generating, open or inspect the image.

Check:

- The frame is upright.
- The crop contains the subject.
- Text is within the frame.
- Stroke is thick enough over bright backgrounds.
- Green accent is legible.
- Output dimensions match the target format.

Use ImageMagick or Python/PIL if dimension verification is needed:

```bash
python3 - <<'PY'
from PIL import Image
im = Image.open("thumbnail.png")
print(im.size)
PY
```

## Common Fixes

- **Text clipped:** reduce `--font-size`, increase `--min-font-size` only if needed, or shorten title.
- **Text covers face:** use `--position lower` or choose another timestamp.
- **Subject cropped badly:** choose another timestamp or generate from a pre-cropped 9:16 source.
- **Accent not applied:** ensure `--accent-words` uses the same word spelling without punctuation.
- **Wrong rotation:** normalize the video first with ffmpeg, then run the thumbnail script.
- **Font unavailable:** pass a direct font path via `--font`.
