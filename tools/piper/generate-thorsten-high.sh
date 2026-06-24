#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "Usage: $0 INPUT_TEXT OUTPUT_WAV [LENGTH_SCALE]" >&2
  exit 2
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPER_BIN="$SCRIPT_DIR/.venv/bin/piper"
VOICE_DIR="$SCRIPT_DIR/voices/de_DE-thorsten-high"
MODEL="$VOICE_DIR/de_DE-thorsten-high.onnx"
CONFIG="$VOICE_DIR/de_DE-thorsten-high.onnx.json"
INPUT_TEXT="$1"
OUTPUT_WAV="$2"
LENGTH_SCALE="${3:-0.82}"

if [[ ! -x "$PIPER_BIN" ]]; then
  echo "Piper binary not found at $PIPER_BIN" >&2
  exit 1
fi

if [[ ! -f "$MODEL" || ! -f "$CONFIG" ]]; then
  echo "Thorsten high voice files are missing under $VOICE_DIR" >&2
  exit 1
fi

"$PIPER_BIN" \
  --model "$MODEL" \
  --config "$CONFIG" \
  --length-scale "$LENGTH_SCALE" \
  --input-file "$INPUT_TEXT" \
  --output-file "$OUTPUT_WAV"
