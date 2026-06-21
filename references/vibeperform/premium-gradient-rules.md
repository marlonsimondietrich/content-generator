# Premium Gradient Rules

Use these rules when designing premium gradient cards, abstract backgrounds, hook cards, chapter cards, and CTA cards for Vibeperform Reels.

## Core Principle

Premium gradients imitate how light spreads in real life. They should be made from layered blurred tonal shapes, not a single flat linear gradient.

## Construction Method

```text
base color
-> organic shape
-> duplicate into lighter tones
-> arrange from dark to light
-> apply strong blur
-> optionally animate shape positions or scale
```

## Design Rules

- Use 3-5 tonal layers.
- Start with one base color, then create lighter variants.
- Arrange layers from dark to light so the light source feels intentional.
- Use organic blob shapes for a natural premium feel.
- Apply enough blur that individual shape edges disappear.
- Let glow leak slightly beyond the rounded card when a premium/neon look is desired.
- Do not put thin text over high-contrast glow areas.
- If the gradient sits behind UI proof or screenshots, reduce opacity and motion.

## Animation Rules

When animated:

- Keep movement subtle.
- Use slow drift, not fast translation.
- Move blobs by roughly 10-30px.
- Pulse scale by roughly 4-8%.
- Use smooth easing such as `sine.inOut`.
- Do not let gradient motion compete with spoken captions.

## Suggested Template Config

```json
{
  "type": "premium-gradient-card",
  "id": "premium-gradient-card",
  "start": 0,
  "end": 3,
  "baseColor": "#a855f7",
  "toneCount": 4,
  "blurRadius": 90,
  "direction": "bottom-right",
  "roundedFrame": true,
  "cardRadius": 36,
  "glow": true,
  "animationEnabled": true,
  "animationDuration": 6,
  "driftAmount": 24,
  "pulseAmount": 0.08,
  "caption": "Premium system"
}
```

## QA Checklist

- The output does not look like one flat linear gradient.
- At least three tonal zones are visible.
- No hard blob outlines remain.
- The light source direction is readable.
- Captions and proof UI stay readable.
- Animation feels like light movement, not a distracting object move.
- The template can be driven from JSON config.

## Source-Derived Note

This rule was extracted from a premium-gradient reference Reel transcribed and reviewed on 2026-06-12. The durable technique is layered blurred tonal shapes that imitate real light spread.
