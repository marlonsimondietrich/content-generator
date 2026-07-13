# Visual Caption And Motion Rules

This file stores reusable visual rules for Vibeperform Reels. Use it during `mareike-marketing-content-generator` planning and HyperFrames production, especially when planning transitions, kinetic captions, snippet layers, and motion blocks.

For caption surfaces, adaptive peer-card rows, semantic media selection, and moving source insets, also apply `../visual-composition-rules.md`. In particular, captions are text-only by default; do not add a large backing rectangle unless the user, approved brand system, or a documented readability test requires it.

## Motion Transition Rules

### Pre-Hidden Entrance Rule

Every element that animates into a slide must be `opacity: 0` and `visibility: hidden` before the slide can paint. Establish this in static CSS and repeat the start state synchronously with `gsap.set()` before the paused timeline is registered or sought. Do not rely only on a delayed `from()` or `fromTo()` tween. Apply this to every animated heading, label, card, image, icon, divider, button, metric, and decorative element on every slide.

Inspect the exact cut frame and its adjacent frames in addition to normal HyperFrames samples. See `../url-scenes-and-english-tts.md` for the complete pattern.

### Match-Cut Pacing: 1:2 Rule

For smooth match-cut transitions, make the second motion about twice as long as the first motion.

Default at 30fps:

| Phase | Frames | Approx. seconds | Purpose |
| --- | ---: | ---: | --- |
| Pre-cut / incoming motion | 5 frames | 0.17s | Creates the initial push into the cut |
| Post-cut / settling motion | 10 frames | 0.33s | Lets the eye land naturally after the cut |

Use the same ratio as a starting point at other frame rates:

```text
postFrames = preFrames * 2
```

Do not default to equal-length in/out motion for match cuts. Equal pacing often feels mechanical or choppy.

### Blur Bridge Rule

Use a short blur bridge to hide hard edges in fast transitions.

Recommended default:

- Add a blur/adjustment layer above the transitioning motion.
- Use Fast Box Blur or an equivalent blur effect.
- Start with blur radius around `10`.
- Apply blur with the same 1:2 timing ratio:
  - `blurFramesBefore = preFrames`
  - `blurFramesAfter = postFrames`

Example:

```json
{
  "transition": {
    "type": "match-cut",
    "preFrames": 5,
    "postFrames": 10,
    "blur": {
      "enabled": true,
      "radius": 10,
      "framesBefore": 5,
      "framesAfter": 10
    }
  }
}
```

### When To Use

Use this rule for:

- match cuts between visual cards
- fast object swaps
- screen-recording to talking-head cuts
- talking-head to proof/screen insert transitions
- template block transitions that should feel premium rather than snappy

Avoid it when:

- the edit intentionally needs a hard comedic snap
- the visual is already motion-blurred in the raw footage
- the transition would hide important text or UI proof

### HyperFrames Implementation Guidance

At 30fps, use these defaults in GSAP/WAAPI/CSS timing:

- `preDuration`: `0.16` to `0.18`
- `postDuration`: `0.32` to `0.36`
- `blurRadius`: `10px`
- easing into the cut: `power2.in`
- easing after the cut: `power3.out` or `expo.out`

The transition peak should be short and decisive. The settling motion should be longer and smoother.

### QA Checks

Before rendering final:

- Scrub around every match cut frame by frame.
- Confirm the second motion has enough time to settle.
- Confirm blur does not make captions unreadable.
- Confirm blur is gone before the next important word or proof frame.
- If the transition feels amateur, first check the 1:2 timing before adding more decoration.

## Source-Derived Note

This rule was extracted from a motion-design reference Reel transcribed and reviewed on 2026-06-12. The durable design principle is the 1:2 pacing and blur ratio, not the specific source style.
