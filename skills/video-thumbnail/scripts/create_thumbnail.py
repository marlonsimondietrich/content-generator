#!/usr/bin/env python3
"""Create a social-video thumbnail from a video frame with bold outlined text."""

from __future__ import annotations

import argparse
import math
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont


FORMATS = {
    "portrait": (1080, 1920),
    "landscape": (1280, 720),
    "square": (1080, 1080),
}

DEFAULT_FONTS = [
    "/System/Library/Fonts/Supplemental/Arial Black.ttf",
    "/System/Library/Fonts/Supplemental/Impact.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/Library/Fonts/Arial Unicode.ttf",
]


def parse_hex(value: str) -> tuple[int, int, int]:
    value = value.strip()
    if value.startswith("#"):
        value = value[1:]
    if len(value) == 3:
        value = "".join(ch * 2 for ch in value)
    if not re.fullmatch(r"[0-9a-fA-F]{6}", value):
        raise argparse.ArgumentTypeError(f"Invalid hex color: {value!r}")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def run(cmd: list[str]) -> None:
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip() or "Command failed: " + " ".join(cmd))


def extract_frame(video: Path, timestamp: float, output: Path) -> None:
    run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            str(timestamp),
            "-i",
            str(video),
            "-frames:v",
            "1",
            str(output),
        ]
    )


def cover_crop(image: Image.Image, size: tuple[int, int]) -> Image.Image:
    target_w, target_h = size
    src_w, src_h = image.size
    scale = max(target_w / src_w, target_h / src_h)
    new_w = int(math.ceil(src_w * scale))
    new_h = int(math.ceil(src_h * scale))
    resized = image.resize((new_w, new_h), Image.Resampling.LANCZOS)
    left = (new_w - target_w) // 2
    top = (new_h - target_h) // 2
    return resized.crop((left, top, left + target_w, top + target_h))


def find_font(user_font: str | None) -> str:
    if user_font:
        path = Path(user_font).expanduser()
        if not path.exists():
            raise FileNotFoundError(f"Font not found: {path}")
        return str(path)
    for path in DEFAULT_FONTS:
        if Path(path).exists():
            return path
    return ""


def load_font(font_path: str, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    if font_path:
        return ImageFont.truetype(font_path, size=size)
    return ImageFont.load_default(size=size)


def text_width(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont, stroke: int) -> int:
    if not text:
        return 0
    box = draw.textbbox((0, 0), text, font=font, stroke_width=stroke)
    return box[2] - box[0]


def normalize_word(word: str) -> str:
    return re.sub(r"^\W+|\W+$", "", word, flags=re.UNICODE).lower()


def wrap_words(
    draw: ImageDraw.ImageDraw,
    words: list[str],
    font: ImageFont.ImageFont,
    max_width: int,
    stroke: int,
) -> list[list[str]]:
    lines: list[list[str]] = []
    current: list[str] = []
    for word in words:
        candidate = current + [word]
        if text_width(draw, " ".join(candidate), font, stroke) <= max_width or not current:
            current = candidate
        else:
            lines.append(current)
            current = [word]
    if current:
        lines.append(current)
    return lines


def fit_font(
    draw: ImageDraw.ImageDraw,
    words: list[str],
    font_path: str,
    start_size: int,
    min_size: int,
    max_width: int,
    max_lines: int,
    stroke_ratio: float,
) -> tuple[ImageFont.ImageFont, list[list[str]], int]:
    for size in range(start_size, min_size - 1, -2):
        font = load_font(font_path, size)
        stroke = max(3, round(size * stroke_ratio))
        lines = wrap_words(draw, words, font, max_width, stroke)
        if len(lines) <= max_lines:
            return font, lines, stroke
    font = load_font(font_path, min_size)
    stroke = max(3, round(min_size * stroke_ratio))
    return font, wrap_words(draw, words, font, max_width, stroke), stroke


def add_bottom_gradient(image: Image.Image, strength: float) -> Image.Image:
    if strength <= 0:
        return image
    strength = max(0.0, min(1.0, strength))
    w, h = image.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pixels = overlay.load()
    start = int(h * 0.42)
    for y in range(start, h):
        t = (y - start) / max(1, h - start)
        alpha = int(255 * strength * (t * t))
        for x in range(w):
            pixels[x, y] = (0, 0, 0, alpha)
    return Image.alpha_composite(image.convert("RGBA"), overlay)


def draw_thumbnail_text(
    image: Image.Image,
    text: str,
    accent_words: set[str],
    font_path: str,
    font_size: int | None,
    min_font_size: int,
    fill: tuple[int, int, int],
    stroke_fill: tuple[int, int, int],
    accent_fill: tuple[int, int, int],
    position: str,
) -> Image.Image:
    image = image.convert("RGBA")
    draw = ImageDraw.Draw(image)
    w, h = image.size
    words = text.split()
    if not words:
        return image

    max_width = int(w * 0.86)
    start_size = font_size or int(h * 0.062)
    max_lines = 3 if len(words) > 4 else 2
    font, lines, stroke = fit_font(
        draw,
        words,
        font_path,
        start_size,
        min_font_size,
        max_width,
        max_lines,
        0.105,
    )

    line_gap = int(font.size * 0.05) if hasattr(font, "size") else 4
    line_heights = []
    line_widths = []
    space_width = text_width(draw, " ", font, stroke)
    for line in lines:
        line_text = " ".join(line)
        box = draw.textbbox((0, 0), line_text, font=font, stroke_width=stroke)
        line_heights.append(box[3] - box[1])
        line_widths.append(box[2] - box[0])
    block_h = sum(line_heights) + line_gap * max(0, len(lines) - 1)

    if position == "upper":
        y = int(h * 0.18)
    elif position == "center":
        y = int((h - block_h) * 0.5)
    else:
        y = int(h * 0.63)
        y = min(y, h - block_h - int(h * 0.08))

    shadow_offset = max(4, round(stroke * 0.8))
    shadow_blur = max(8, round(stroke * 1.4))

    shadow = Image.new("RGBA", image.size, (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    cursor_y = y
    for line, line_w, line_h in zip(lines, line_widths, line_heights):
        x = int((w - line_w) / 2)
        for idx, word in enumerate(line):
            color = accent_fill if normalize_word(word) in accent_words else fill
            shadow_draw.text(
                (x + shadow_offset, cursor_y + shadow_offset),
                word,
                font=font,
                fill=(0, 0, 0, 230),
                stroke_width=stroke,
                stroke_fill=(0, 0, 0, 230),
            )
            x += text_width(draw, word, font, stroke) + (space_width if idx < len(line) - 1 else 0)
        cursor_y += line_h + line_gap
    shadow = shadow.filter(ImageFilter.GaussianBlur(shadow_blur))
    image = Image.alpha_composite(image, shadow)
    draw = ImageDraw.Draw(image)

    cursor_y = y
    for line, line_w, line_h in zip(lines, line_widths, line_heights):
        x = int((w - line_w) / 2)
        for idx, word in enumerate(line):
            color = accent_fill if normalize_word(word) in accent_words else fill
            draw.text(
                (x, cursor_y),
                word,
                font=font,
                fill=color,
                stroke_width=stroke,
                stroke_fill=stroke_fill,
            )
            x += text_width(draw, word, font, stroke) + (space_width if idx < len(line) - 1 else 0)
        cursor_y += line_h + line_gap
    return image


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Create a social thumbnail from a video.")
    parser.add_argument("video", type=Path)
    parser.add_argument("--output", "-o", type=Path, default=Path("thumbnail.png"))
    parser.add_argument("--text", default=None)
    parser.add_argument("--accent-words", default="")
    parser.add_argument("--time", type=float, default=2.0)
    parser.add_argument("--format", choices=sorted(FORMATS), default="portrait")
    parser.add_argument("--font", default=None, help="Path to .ttf/.otf/.ttc font file")
    parser.add_argument("--font-size", type=int, default=None)
    parser.add_argument("--min-font-size", type=int, default=48)
    parser.add_argument("--fill", type=parse_hex, default=parse_hex("#ffffff"))
    parser.add_argument("--stroke", type=parse_hex, default=parse_hex("#050505"))
    parser.add_argument("--accent", type=parse_hex, default=parse_hex("#27e66b"))
    parser.add_argument("--position", choices=["lower", "center", "upper"], default="lower")
    parser.add_argument("--gradient", type=float, default=0.34)
    parser.add_argument("--quality", type=int, default=95)
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    video = args.video.expanduser()
    if not video.exists():
        print(f"Video not found: {video}", file=sys.stderr)
        return 2

    text = args.text if args.text is not None else video.stem.replace("_", " ").replace("-", " ")
    accent_words = {
        normalize_word(word)
        for chunk in args.accent_words.split(",")
        for word in chunk.split()
        if normalize_word(word)
    }

    output = args.output.expanduser()
    output.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        frame_path = Path(tmp) / "frame.png"
        extract_frame(video, args.time, frame_path)
        frame = Image.open(frame_path).convert("RGB")

    image = cover_crop(frame, FORMATS[args.format])
    image = add_bottom_gradient(image, args.gradient)
    font_path = find_font(args.font)
    image = draw_thumbnail_text(
        image,
        text,
        accent_words,
        font_path,
        args.font_size,
        args.min_font_size,
        args.fill,
        args.stroke,
        args.accent,
        args.position,
    )

    suffix = output.suffix.lower()
    if suffix in {".jpg", ".jpeg"}:
        image.convert("RGB").save(output, quality=args.quality, optimize=True)
    elif suffix == ".webp":
        image.convert("RGB").save(output, quality=args.quality, method=6)
    else:
        image.save(output)

    print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
