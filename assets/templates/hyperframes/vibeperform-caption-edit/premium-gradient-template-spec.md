# Premium Gradient Card Template Spec

Implemented snippet types:

- `premium-gradient-background`
- `premium-gradient-card`

Purpose: create premium gradient cards and abstract backgrounds using layered blurred tonal shapes.

## Use Cases

- Hook title cards
- Chapter cards
- Concept cards
- CTA backgrounds
- Proof slide backgrounds
- Premium UI framing
- Abstract visual inserts between talking-head sections

## Config Shape

```json
{
  "type": "premium-gradient-background",
  "id": "premium-gradient-card",
  "start": 0,
  "end": 3,
  "left": 120,
  "top": 340,
  "width": 840,
  "height": 840,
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

## Rendering Behavior

1. Create a fixed card container.
2. Clip it to rounded corners when `roundedFrame` is true.
3. Generate 3-5 organic blob layers from `baseColor`.
4. Make each layer progressively lighter.
5. Position darker layers toward the shadow side.
6. Position lighter layers near the configured light direction.
7. Apply high blur to all blob layers.
8. Add a soft outer glow when `glow` is true.
9. Optionally animate blob position and scale.
10. Render optional caption as a separate high-contrast layer.

## Motion Defaults

```text
animationDuration: 6-10s
driftAmount: 10-30px
pulseAmount: 0.04-0.08
easing: sine.inOut
```

Motion should feel like moving light, not sliding objects.

## Implementation Notes

- Use deterministic blob shapes so HyperFrames renders are repeatable.
- Use CSS variables for generated tones when possible.
- Keep the snippet data-driven from `edit-config.json`.
- If implemented in `snippet-layers.js`, add a helper for deriving lighter tones from `baseColor`.
- Avoid a single `linear-gradient(...)` as the primary look; layered blurred shapes are the point.

## QA

- Inspect one static frame and one mid-animation frame.
- Check caption contrast against the brightest glow zone.
- Check that UI proof remains readable if layered above the card.
- Confirm the card still reads premium when exported at mobile size.
