# Raw Video Audio Polish Rules

Use these rules during `mareike-marketing-content-generator` intake and HyperFrames production when Marlon provides raw talking-head footage.

## Sweetened 1.05 Preset

Use the `sweetened 1.05` preset when a raw take should feel slightly faster, brighter, and more retention-friendly for Instagram.

### Defaults

- Speed raw video and audio to `1.05x`.
- Let the voice pitch rise with the speed change.
- Do not preserve original pitch for this preset.
- Treat 528 Hz as the reference idea from the source Reel, not as a hard speech-tuning target.
- Normalize loudness after the speed/pitch change.

### Practical Interpretation

The source Reel calls out 528 Hz as the "love frequency" and then demonstrates a much subtler creator workflow: raise speed to `1.05` and pitch up with it.

For Vibeperform, use:

- `1.05x` as the normal setting.
- `1.03x` as the safer fallback if the voice becomes too sharp.
- No hard retune to 528 Hz for spoken voice.

## FFmpeg Reference

Inspect the source sample rate first:

```bash
ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of default=nw=1:nk=1 raw/input.mp4
```

For a 48 kHz source:

```bash
ffmpeg -y -i raw/input.mp4 \
  -filter_complex "[0:v]setpts=PTS/1.05[v];[0:a]asetrate=48000*1.05,aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  normalized/input_sweetened_105.mp4
```

For other sample rates, replace `48000` with the detected sample rate.

## Workflow Placement

Apply before transcription and caption generation:

1. Keep original raw files unchanged in `raw/`.
2. Create sweetened files in `normalized/`.
3. Transcribe the sweetened file.
4. Use the sweetened file as HyperFrames `source_hf.mp4`.
5. Generate caption timings from the sweetened audio.

## QA

- Duration should become roughly `original_duration / 1.05`.
- Lip sync must stay tight.
- Voice must remain recognizably Marlon.
- Sibilance must not become harsh.
- German speech must remain intelligible.
- Use `1.03x` or skip if the raw take is already fast, serious, emotional, or high-trust.
- Never apply this to legal, sensitive, testimonial, or high-stakes clips without checking whether the brighter speed damages credibility.

## Source

Extracted on 2026-06-12 from a short-form audio sweetening Reel about `1.05` speed, pitch-up, and the 528 Hz reference.
