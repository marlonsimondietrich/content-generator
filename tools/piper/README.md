# Piper Thorsten High

Local German TTS setup for Mareike Marketing video jobs.

Use this only when German text needs spoken audio and no usable original audio exists for that text, or when the user explicitly asks for German TTS. The director owns the approved spoken script and pronunciation notes before this tool is run.

## Runtime

- Piper binary: `tools/piper/.venv/bin/piper`
- Voice model: `tools/piper/voices/de_DE-thorsten-high/de_DE-thorsten-high.onnx`
- Voice config: `tools/piper/voices/de_DE-thorsten-high/de_DE-thorsten-high.onnx.json`

The installed Piper package is `piper-tts`. The Thorsten high German voice is an ONNX Piper voice from `Thorsten-Voice/Piper`.

The large `.onnx` voice model is intentionally ignored by Git. Install or copy it locally before using `generate-thorsten-high.sh`; the checked-in JSON file alone is not enough to synthesize audio.

## Usage

```bash
tools/piper/generate-thorsten-high.sh input.txt output.wav
```

Optional third argument controls speech speed via Piper `--length-scale`:

```bash
tools/piper/generate-thorsten-high.sh input.txt output.wav 0.82
```

Lower values speak faster. For the Workinger promo, `0.82` plus a small ffmpeg `atempo=1.038` pass matched the existing 15.57 second composition.

## Sources

- Piper: https://github.com/OHF-voice/piper1-gpl
- PyPI package: https://pypi.org/project/piper-tts/
- Thorsten voice files: https://huggingface.co/Thorsten-Voice/Piper
