---
name: mareike-marketing-init
description: Initialize Mareike Marketing for a project by creating a smart brand style profile from optional brandbooks, websites, logos, screenshots, exact colors, color names, mood words, audience notes, or plain user descriptions. Use when setting up /mareike-marketing-init, customizing templates, generating brand colors/fonts/caption style, or preparing project-local .mareike-marketing brand files before video/content production.
---

# Mareike Marketing Init

## Goal

Create a project-local Mareike Marketing style system without requiring a formal brandbook.

Primary outputs:

- `.mareike-marketing/brand-profile.json`
- `.mareike-marketing/brand-profile.normalized.json`
- `.mareike-marketing/brand.generated.css`
- `.mareike-marketing/brand-context.md`
- `.mareike-marketing/brand-source-report.md`
- `.mareike-marketing/style-preview.html`

## Intake

Ask for a brandbook or website only as optional evidence. If none exists, continue with the user's description.

Accept any of these inputs:

- Exact colors such as `#0F766E`, `dark green`, `cream`, `black and gold`.
- Mood words such as `warm`, `premium`, `bold`, `trustworthy`, `minimal`, `local`, `craft`, `not corporate`.
- Brand name, offer, audience, region, CTA, words to avoid, or competitors.
- Website URL, logo, screenshot, PDF, Markdown brand notes, or pasted copy.
- A rough sentence such as `modern, warm, trustworthy, not too corporate`.

If the user gives weak input, synthesize 2-3 palette directions and ask for approval before finalizing. If the user gives exact anchors, use them and only adjust for readability or contrast.

## Brand Profile Rules

Read `references/brand-profile-schema.md` from the Mareike Marketing content-generator skill when available.

Create `brand-profile.json` with:

- `brandName`
- `styleIntent`
- `colors.primary`, `accent`, `background`, `surface`, `text`, `muted`, `captionFill`, `captionStroke`, `captionAccent`, `captionPill`
- `typography.bodyFontFamily`, `headingFontFamily`, `captionFontFamily`, `captionFontWeight`
- `motion.gradientBaseColor`, `motion.mood`
- `content.ctaText`, `content.ctaPill`, `content.tone`, `content.noGoWords`
- `sources`
- `confidence`

Use system font stacks by default. Do not rely on remote web fonts in final renders unless the font files are provided locally.

## Style Intelligence

Make practical design decisions:

- Choose one primary color, one secondary accent, one dark background, and one light surface.
- Add a secondary accent when the user's palette is too one-note.
- Prefer high-contrast caption fill and stroke over exact color purity.
- Use a dark caption stroke for bright footage and a light fill for social readability.
- Keep CTA colors clear and readable on mobile.
- If a website palette is noisy, extract the repeated brand colors, not every decorative color.
- If a logo color conflicts with readability, keep it as a brand accent but choose safer caption colors.
- If the brand is conservative, reduce glow, saturation, and fast motion in `motion.mood`.
- If the brand is playful or creator-led, allow brighter accents and stronger caption emphasis.

## Generated Files

Write `.mareike-marketing/brand-context.md` as concise production guidance:

- Audience
- Tone
- Offer and CTA
- Visual style
- Caption style
- Claims allowed
- Claims needing confirmation
- Words or styles to avoid

Write `.mareike-marketing/brand-source-report.md`:

- Inputs reviewed
- Values inferred from user description
- Values inferred from website or brandbook
- Low-confidence decisions
- Contrast or readability adjustments
- Open questions

After writing `brand-profile.json`, run the apply script from the content-generator skill:

```bash
MAREIKE_MARKETING_SKILL_DIR="${MAREIKE_MARKETING_SKILL_DIR:-/path/to/mareike-marketing-content-generator}"

node "$MAREIKE_MARKETING_SKILL_DIR/scripts/apply-brand-profile.mjs" \
  --profile .mareike-marketing/brand-profile.json \
  --out .mareike-marketing/brand.generated.css \
  --preview .mareike-marketing/style-preview.html \
  --write-profile .mareike-marketing/brand-profile.normalized.json
```

Open or show `.mareike-marketing/style-preview.html` when possible. Treat it as the first approval surface for colors, caption style, cards, and CTA.

## Approval Loop

Do not treat the first synthesized style as final when the user gave only mood words. Present the preview and ask what should change:

- More serious or more playful.
- Warmer or cooler.
- More premium or more practical.
- Stronger caption color or calmer caption color.
- Darker background or lighter cards.

When approved, the content generator should use `.mareike-marketing/brand-profile.json` and `.mareike-marketing/brand.generated.css` before falling back to Vibeperform defaults.
