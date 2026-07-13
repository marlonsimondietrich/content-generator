# URL Scene Reveals And English TTS

Use these rules for custom scenes derived from websites, URLs, screenshots, or page copy, and whenever an English marketing video needs synthetic spoken audio.

## Contents

1. Objective
2. Deterministic entrance states
3. Background motion
4. Transition-frame QA
5. Carter English TTS
6. Audio acceptance

## 1. Objective

Prevent URL-derived videos from briefly showing completed slide content before entrance animations begin. Every element that animates into view must be invisible before the scene becomes visible, including on the first rendered frame after a cut or seek.

## 2. Deterministic Entrance States

Do not rely on a delayed GSAP `from()`, `fromTo()`, or timeline callback to establish an element's hidden state. HyperFrames or the browser may paint the completed CSS layout before the tween reaches its start time.

Use two layers of protection:

1. Hide all entrance targets in static CSS before JavaScript runs.
2. Set the same hidden start values synchronously before marking the scene prepared and before registering its timeline.

```css
.scene:not(.is-prepared) {
  visibility: hidden;
}

.reveal {
  opacity: 0;
  visibility: hidden;
}
```

```js
function prepareScene(scene) {
  const targets = scene.querySelectorAll(".reveal");
  gsap.set(targets, { autoAlpha: 0 });
  scene.classList.add("is-prepared");
}

function reveal(tl, target, at, from = {}) {
  gsap.set(target, { ...from, autoAlpha: 0 });
  tl.to(target, { autoAlpha: 1, x: 0, y: 0, duration: 0.45, ease: "power3.out" }, at);
}

prepareScene(scene);
reveal(tl, title, 0.15, { y: 22 });
reveal(tl, body, 0.32, { y: 16 });
```

Rules:

- Apply the invariant to every animated heading, label, image, card, icon, divider, button, metric, and decorative mark on every slide.
- Keep a persistent background visible only when it is intentionally not an entrance element.
- Prepare dynamically created elements before the scene root becomes visible.
- Use `autoAlpha` when possible so `opacity: 0` also sets `visibility: hidden`.
- End finite scene elements with a hard hide when the scene should no longer contribute to the composition.
- Keep paused, seekable timelines in `window.__timelines`; never call `play()` for render-critical motion.

The bundled caption template already pre-hides `.caption-group` and `.vp-layer`. Preserve those rules when copying or extending it. Custom URL scenes must implement the same invariant explicitly.

Derive the canvas and platform rules from the aligned Delivery Target in `delivery-target-and-qa-context.md`. For an explicitly requested 16:9 promo, use 1920x1080 at 30 fps unless the user, source, or delivery platform specifies another resolution. Treat 1080x1920 and Instagram safe zones as vertical-social defaults, not as overrides of a landscape target.

## 3. Background Motion

Separate a background image's short entrance fade from its longer pan or zoom. A single long tween that includes opacity makes the image remain faint for too long.

```js
gsap.set(photo, { autoAlpha: 0, scale: 1.08, xPercent: -1.5 });
tl.to(photo, { autoAlpha: 1, duration: 0.35, ease: "power2.out" }, 0);
tl.to(photo, { scale: 1, xPercent: 0, duration: sceneDuration, ease: "none" }, 0);
```

## 4. Transition-Frame QA

Lint, validation, and evenly spaced inspect samples can miss a one-frame flash. For every scene cut, inspect:

- the final frame before the cut;
- the exact cut frame;
- the first frame after the cut;
- one frame during the first reveal;
- one settled frame after all intended elements have appeared.

Block delivery if the cut frame shows the completed layout, if hidden elements flash, or if an element disappears and then re-enters. Record these transition samples in the director review and give the low-context critic access to them.

## 5. Carter English TTS

When an English job needs synthetic narration, use Carter VibeVoice as the default high-quality English voice:

- Repository: `cstr/vibevoice-realtime-0.5b-GGUF`
- Base model: `vibevoice-realtime-0.5b-q4_k.gguf`
- Voice model: `vibevoice-voice-en-Carter_man.gguf`
- Runtime: CrispASR with the `vibevoice-tts` backend
- Final render: 20 TTS steps
- Quick pronunciation/timing test: 10 TTS steps
- On macOS, prefer the Metal VAE backend when available.

Use the bundled helper. It checks both GGUF files and automatically downloads any missing file from Hugging Face before generation:

```bash
node "$MAREIKE_MARKETING_SKILL_DIR/scripts/generate-carter-english.mjs" \
  --text-file source/voiceover-en.txt \
  --output source/voiceover-carter.wav \
  --crispasr-bin /path/to/crispasr
```

For a short test pass:

```bash
node "$MAREIKE_MARKETING_SKILL_DIR/scripts/generate-carter-english.mjs" \
  --text "A short pronunciation and timing test." \
  --output checks/carter-test.wav \
  --crispasr-bin /path/to/crispasr \
  --test
```

Set `MAREIKE_VIBEVOICE_MODEL_DIR` to reuse a specific model cache. The default is `~/.cache/mareike-marketing/vibevoice`. Set `CRISPASR_BIN` instead of passing the runtime path repeatedly.

Do not silently fall back to a lower-quality system voice such as macOS Daniel. If Carter or CrispASR cannot run after the automatic model-download attempt, report the concrete problem and require explicit user approval before using another voice.

## 6. Audio Acceptance

Before final rendering:

1. Generate a short 10-step test and listen for pronunciation, pace, voice identity, and unwanted truncation.
2. Generate the approved full script at 20 steps.
3. Verify exact duration with `ffprobe` and update HyperFrames audio duration/timing.
4. Check the spoken message against the approved script; use ASR or a manual transcript for longer narration.
5. Check loudness, peak level, silence, clipping, and the final tail.
6. Save the TTS command or log so the selected Carter voice model is auditable.

Do not replace usable original English audio unless the user requests a voiceover replacement or the director documents why the original is unusable.
