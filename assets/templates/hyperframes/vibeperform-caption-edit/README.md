# Caption Edit Template

Reusable HyperFrames template for the `mareike-marketing-content-generator` skill. Keep `index.html`, `styles.css`, `caption-engine.js`, and `snippet-layers.js` stable. For each Reel, generate only the JSON inputs, `brand.generated.css`, and the small `data.generated.js` wrapper.

## Files

- `index.html` is the fixed HyperFrames composition.
- `styles.css` contains the caption, overlay, card, and snippet styling.
- `caption-engine.js` builds and animates caption groups synchronously.
- `snippet-layers.js` mounts reusable overlay snippets from config.
- `brand.generated.css` is generated per project from `.mareike-marketing/brand-profile.json`; the bundled file is intentionally empty.
- `caption-groups.json` is generated per job from transcript/storyboard.
- `edit-config.json` is generated per job for media, duration, caption position, and enabled layers.
- `data.generated.js` is generated from the two JSON files and loaded synchronously by `index.html`.
- `build-data.mjs` also synchronizes the copied `index.html` static `data-duration` and media `src` attributes from `edit-config.json`, because HyperFrames compiles those before runtime JS executes.
- `caption-overrides.json` is an empty compatibility file for HyperFrames environments that request it.

## Per-Job Setup

From a job `hyperframes/` folder:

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
cp "$TEMPLATE_DIR/caption-groups.example.json" caption-groups.json
cp "$TEMPLATE_DIR/edit-config.example.json" edit-config.json
```

Then edit or generate only:

```text
caption-groups.json
edit-config.json
```

Build the synchronous data wrapper:

```bash
node build-data.mjs --captions caption-groups.json --config edit-config.json --output data.generated.js
```

This command writes `data.generated.js` and updates only the static duration/media attributes in the copied `index.html`.

## Composition Defaults

- Captions are text-only by default. Omit `caption.panel` or set it to `false`; use `true` only when an approved design or a documented readability problem requires a backing panel.
- `.caption-group` and `.vp-layer` are statically pre-hidden so their entrance timelines cannot flash the completed state. Preserve this CSS. Any custom slide element added outside these layers must also start at `opacity: 0` and hidden visibility in CSS and receive a synchronous GSAP start state before the scene becomes visible.
- `process-steps` accepts 2-4 peer items and automatically creates the same number of equal-width columns across the usable frame width.
- A moving source-video inset is a media-compositing operation, not a static snippet layer. Create it before HyperFrames with `scripts/compose-video-inset.mjs`, using the semantically correct raw recording as the inset source.

If `.mareike-marketing/brand-profile.json` exists for the project, generate the local brand CSS before building or rendering:

```bash
node "$MAREIKE_MARKETING_SKILL_DIR/scripts/apply-brand-profile.mjs" \
  --profile ../.mareike-marketing/brand-profile.json \
  --out brand.generated.css \
  --config edit-config.json
```

## Caption Data Shape

```json
[
  {
    "start": 0.2,
    "end": 1.35,
    "words": [
      { "text": "KI", "start": 0.2, "end": 0.54, "pill": true },
      { "text": "braucht", "start": 0.54, "end": 0.9 },
      { "text": "Workflow", "start": 0.9, "end": 1.35, "emphasis": true }
    ]
  }
]
```

## Snippet Layer Types

- `background-shine`
- `progress-ribbon`
- `hook-title`
- `process-steps`
- `proof-metric`
- `screen-callout`
- `security-badge`
- `cta-lower-third`
- `mini-note`
- `system-frame`
- `definition-card`
- `callout-map`
- `dot-to-chart`
- `premium-gradient-background`
- `premium-gradient-card`
- `visual-asset`
- `url-card`
- `html-capture`
- `explainer-sequence`
- `comparison-panel`

Disable a layer with `"enabled": false` instead of deleting it when iterating.

## Visual Storytelling Insert Layers

Use these layers when a spoken segment is easier to understand with a supporting visual. They should clarify, prove, or structure the audio. Do not use them as decorative filler.

All source files used by these layers must be local to the HyperFrames job directory before render. For URL and HTML references, capture the page or HTML into a PNG first and reference that local file. Live remote loading is not render-safe.

### `visual-asset`

Best for: PNG/JPG/WebP/SVG proof images, diagrams, UI screenshots, or supplied visuals.

Config:

```json
{
  "type": "visual-asset",
  "id": "visual-proof",
  "start": 1.6,
  "end": 3.8,
  "src": "assets/visuals/proof.png",
  "fit": "cover",
  "objectPosition": "center",
  "label": "What changed",
  "detail": "One short sentence tied to the audio"
}
```

### `url-card`

Best for: showing a referenced page, source, offer page, or URL mentioned in the video.

Config:

```json
{
  "type": "url-card",
  "id": "source-url",
  "start": 3.6,
  "end": 5.9,
  "label": "Source",
  "title": "Referenced page title",
  "detail": "Why this page matters here",
  "url": "https://example.com/page",
  "displayUrl": "example.com/page",
  "faviconSrc": "assets/visuals/favicon.png",
  "screenshotSrc": "assets/visuals/page.png"
}
```

### `html-capture`

Best for: user-provided HTML snippets, mockups, local pages, or lightweight demos. Final renders should use `screenshotSrc`. Use `allowIframe: true` only for trusted, static, local HTML during iteration.

Config:

```json
{
  "type": "html-capture",
  "id": "html-snapshot",
  "start": 5.8,
  "end": 8.2,
  "title": "Local HTML snapshot",
  "detail": "Captured before final render",
  "screenshotSrc": "assets/visuals/local-html.png"
}
```

### `explainer-sequence`

Best for: visualizing a process, framework, sequence, or transformation while the voice explains it.

Config:

```json
{
  "type": "explainer-sequence",
  "id": "explainer",
  "start": 2.2,
  "end": 5.4,
  "title": "How it works",
  "detail": "One audio segment, one visual structure",
  "steps": [
    { "title": "Input", "detail": "Raw context" },
    { "title": "Signal", "detail": "What matters" },
    { "title": "Output", "detail": "Clear next step" }
  ]
}
```

### `comparison-panel`

Best for: before/after, claim/evidence, old/new, or problem/solution beats.

Config:

```json
{
  "type": "comparison-panel",
  "id": "before-after",
  "start": 6.2,
  "end": 9.3,
  "label": "Before / After",
  "before": {
    "eyebrow": "Before",
    "title": "Scattered context",
    "detail": "Too many inputs to scan quickly"
  },
  "after": {
    "eyebrow": "After",
    "title": "Clear visual proof",
    "detail": "The explanation gets a concrete image"
  }
}
```

## Motion Template Blocks

These blocks are inspired by abstract systems-animation reels and work best as short visual inserts between talking-head sections, over quiet background footage, or as opening/closing structure moments. Keep them short and let captions carry the spoken message.

## Transition Motion Rules

Default smooth transition rule:

- Use a 1:2 pacing ratio for match cuts.
- At 30fps, start with `5` frames before the cut and `10` frames after the cut.
- Add a short blur bridge when the transition feels choppy.
- Start with blur radius around `10px`.
- Apply blur with the same 1:2 timing: `5` frames before, `10` frames after.
- Keep blur out of important captions, UI proof, faces, and CTA text.

Equivalent timing for HyperFrames:

```text
preDuration: 0.16-0.18s
postDuration: 0.32-0.36s
blurRadius: 10px
```

## Premium Gradient Rules

For premium gradient cards, abstract backgrounds, hook cards, and CTA cards, read:

- `references/vibeperform/premium-gradient-rules.md`
- `assets/templates/hyperframes/vibeperform-caption-edit/premium-gradient-template-spec.md`

Core rule: build premium gradients from layered blurred tonal shapes that imitate real light spread. Do not rely on one flat linear gradient when the goal is a premium visual.

Implemented snippet types:

- `premium-gradient-background`: full-frame animated premium gradient, closest to `background-shine`.
- `premium-gradient-card`: clipped rounded-card variant for hook/title/chapter cards.

Example:

```json
{
  "type": "premium-gradient-background",
  "id": "premium-gradient-main",
  "start": 0,
  "end": 10.8,
  "baseColor": "#A855F7",
  "toneCount": 4,
  "blurRadius": 120,
  "direction": "bottom-right",
  "animationDuration": 6.4,
  "driftAmount": 34,
  "pulseAmount": 0.06,
  "opacity": 0.72
}
```

### `system-frame`

Best for: introducing a concept, system, method, offer, or strategic frame.

Behavior: a neon circular frame draws on, anchor points appear, centered text fades in, then a diamond frame overlays/morphs the feeling from "idea" into "system".

Use when the script says something like:

- "Das ist kein Tool, das ist ein System."
- "So bauen wir AI in deinen Prozess."
- "Aus Ideen werden Workflows."

Config:

```json
{
  "type": "system-frame",
  "id": "system-frame",
  "start": 0.15,
  "end": 2.8,
  "label": "AI System",
  "detail": "From raw idea to repeatable workflow"
}
```

### `definition-card`

Best for: naming one principle, framework part, benefit, or chapter.

Behavior: a small capsule expands into a gradient card, a light sweep crosses the card, a sparkle icon appears, then title and detail fade in.

Use when the script needs one clear term:

- "Analyse"
- "Struktur"
- "Automation"
- "Datenschutz"

Config:

```json
{
  "type": "definition-card",
  "id": "definition-card",
  "start": 2.7,
  "end": 4.8,
  "title": "Structure",
  "detail": "Defines the next move"
}
```

### `dot-to-chart`

Best for: showing progress, prioritization, signal, focus, scoring, or process maturity.

Behavior: dots appear in sequence, a neon arc draws between early points, stems grow upward into a minimal chart, and a small label appears underneath.

Use when the script moves from scattered input to organized output:

- "Wir finden die wichtigsten Hebel."
- "Dann priorisieren wir."
- "Aus Chaos wird Fokus."

Config:

```json
{
  "type": "dot-to-chart",
  "id": "dot-chart",
  "start": 4.55,
  "end": 7.0,
  "label": "Focus organizes motion",
  "values": [0.18, 0.26, 0.42, 0.58, 0.78, 0.92]
}
```

### `callout-map`

Best for: listing 3-4 modules, workflow phases, product benefits, or content-generation steps.

Behavior: the scene switches to a clean white canvas, thin connector curves draw on, endpoint dots appear, and black pill labels stagger into place.

Use when the script names several connected pieces:

- "Strategie, Aufnahme, Edit, Distribution."
- "Workshop, Prototyp, Umsetzung, Schulung."
- "Input, Script, Render, Publish."

Config:

```json
{
  "type": "callout-map",
  "id": "callout-map",
  "start": 6.85,
  "end": 10.4,
  "items": ["Build structure", "Create rhythm", "Shape meaning", "Ship faster"]
}
```

### Placement

Every new block accepts optional `top`, `right`, `bottom`, `left`, `width`, and `height` values in `edit-config.json`. Use numbers for pixels or strings for CSS values.

Example:

```json
{
  "type": "definition-card",
  "id": "definition-card-bottom",
  "start": 3.2,
  "end": 5.1,
  "left": 72,
  "bottom": 260,
  "width": 620,
  "title": "Automation",
  "detail": "Removes repeated admin"
}
```

## Validation And Render

Run from the job `hyperframes/` folder:

```bash
npx hyperframes lint .
npx hyperframes validate . --timeout 5000
npx hyperframes inspect . --samples 8
```

Render logs must go to a file so the agent does not process the full render stream:

```bash
npx hyperframes render . --output ../renders/final.mp4 --quality high --fps 30 > ../checks/render.log 2>&1
tail -n 40 ../checks/render.log
```

Only read the final summary or the last 20-40 lines unless debugging requires more.
