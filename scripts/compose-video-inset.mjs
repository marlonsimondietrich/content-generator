#!/usr/bin/env node

import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);

function argValue(name, fallback = null) {
  const index = args.indexOf(name);
  return index >= 0 && index + 1 < args.length ? args[index + 1] : fallback;
}

function hasFlag(name) {
  return args.includes(name);
}

function required(name) {
  const value = argValue(name);
  if (!value) {
    throw new Error(`Missing required argument: ${name}`);
  }
  return value;
}

function numeric(name, fallback = null) {
  const raw = argValue(name, fallback);
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid numeric value for ${name}: ${raw}`);
  }
  return value;
}

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, {
    encoding: "utf8",
    stdio: options.capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });
  if (result.status !== 0) {
    const detail = options.capture ? result.stderr.trim() : "";
    throw new Error(`${command} failed${detail ? `: ${detail}` : ""}`);
  }
  return options.capture ? result.stdout : "";
}

function probe(file) {
  const output = run(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height,avg_frame_rate:format=duration",
      "-of",
      "json",
      file,
    ],
    { capture: true },
  );
  const data = JSON.parse(output);
  const stream = data.streams?.[0];
  if (!stream) {
    throw new Error(`No video stream found: ${file}`);
  }
  const [fpsNumerator, fpsDenominator] = String(stream.avg_frame_rate || "30/1")
    .split("/")
    .map(Number);
  return {
    width: Number(stream.width),
    height: Number(stream.height),
    duration: Number(data.format?.duration),
    fps: fpsDenominator ? fpsNumerator / fpsDenominator : 30,
  };
}

function normalizeHex(value) {
  const raw = String(value || "A855F7").replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) {
    throw new Error(`Invalid border color: ${value}`);
  }
  return raw.toUpperCase();
}

function placement(position, marginX, marginY, customX, customY) {
  if (customX !== null || customY !== null) {
    if (customX === null || customY === null) {
      throw new Error("Use --x and --y together");
    }
    return { x: String(customX), y: String(customY) };
  }
  const placements = {
    "top-right": { x: `main_w-overlay_w-${marginX}`, y: String(marginY) },
    "top-left": { x: String(marginX), y: String(marginY) },
    "bottom-right": { x: `main_w-overlay_w-${marginX}`, y: `main_h-overlay_h-${marginY}` },
    "bottom-left": { x: String(marginX), y: `main_h-overlay_h-${marginY}` },
  };
  if (!placements[position]) {
    throw new Error(`Unsupported --position: ${position}`);
  }
  return placements[position];
}

function main() {
  if (hasFlag("--help")) {
    console.log(`Usage:
  node scripts/compose-video-inset.mjs \\
    --base base.mp4 --inset raw-take.mp4 --output composite.mp4 \\
    --start 12.4 --end 17.2 [--source-start 0] [--source-end 4.8]

Options:
  --position top-right|top-left|bottom-right|bottom-left (default: top-right)
  --width PX          inset width; defaults to 30% of the base canvas
  --margin-x PX       horizontal safe margin (default: 54)
  --margin-y PX       vertical safe margin (default: 160)
  --x PX --y PX       explicit placement after visual face/safe-zone review
  --border-color HEX  default: A855F7
  --border-width PX   default: 8
  --fade SECONDS      default: 0.18
  --crf NUMBER        default: 18
  --preset NAME       default: fast
  --dry-run           print the ffmpeg invocation without rendering`);
    return;
  }

  const base = resolve(required("--base"));
  const inset = resolve(required("--inset"));
  const output = resolve(required("--output"));
  if (base === output || inset === output) {
    throw new Error("Output must differ from both input files");
  }

  const baseMeta = probe(base);
  const insetMeta = probe(inset);
  const start = numeric("--start");
  const end = numeric("--end");
  const sourceStart = numeric("--source-start", 0);
  const sourceEnd = numeric("--source-end", sourceStart + (end - start));
  if (!(start >= 0 && end > start && end <= baseMeta.duration + 0.05)) {
    throw new Error(`Inset timing must fit the base duration (${baseMeta.duration.toFixed(3)}s)`);
  }
  if (!(sourceStart >= 0 && sourceEnd > sourceStart && sourceEnd <= insetMeta.duration + 0.05)) {
    throw new Error(`Source timing must fit the inset duration (${insetMeta.duration.toFixed(3)}s)`);
  }

  const width = Math.round(numeric("--width", baseMeta.width * 0.3));
  if (width < 160 || width > baseMeta.width * 0.5) {
    throw new Error(`Inset width must be between 160px and 50% of the base width (${baseMeta.width}px)`);
  }
  const marginX = Math.round(numeric("--margin-x", 54));
  const marginY = Math.round(numeric("--margin-y", 160));
  const borderWidth = Math.round(numeric("--border-width", 8));
  const fade = Math.max(0, Math.min(numeric("--fade", 0.18), (end - start) / 3));
  const position = argValue("--position", "top-right");
  const customX = argValue("--x");
  const customY = argValue("--y");
  const { x, y } = placement(position, marginX, marginY, customX, customY);
  const borderColor = normalizeHex(argValue("--border-color", "A855F7"));
  const targetDuration = end - start;
  const sourceDuration = sourceEnd - sourceStart;
  const speed = sourceDuration / targetDuration;
  const fps = Math.max(1, Math.round(baseMeta.fps || 30));

  const insetFilter = [
    `trim=start=${sourceStart}:end=${sourceEnd}`,
    `setpts=(PTS-STARTPTS)/${speed}+${start}/TB`,
    `scale=${width}:-2`,
    "format=rgba",
    `pad=iw+${borderWidth * 2}:ih+${borderWidth * 2}:${borderWidth}:${borderWidth}:color=0x${borderColor}@1`,
    fade > 0 ? `fade=t=in:st=${start}:d=${fade}:alpha=1` : null,
    fade > 0 ? `fade=t=out:st=${end - fade}:d=${fade}:alpha=1` : null,
  ]
    .filter(Boolean)
    .join(",");
  const filter = `[1:v]${insetFilter}[pip];[0:v][pip]overlay=x=${x}:y=${y}:eof_action=pass:enable='between(t,${start},${end})'[v]`;

  mkdirSync(dirname(output), { recursive: true });
  const ffmpegArgs = [
    "-hide_banner",
    "-y",
    "-i",
    base,
    "-i",
    inset,
    "-filter_complex",
    filter,
    "-map",
    "[v]",
    "-map",
    "0:a?",
    "-c:v",
    "libx264",
    "-preset",
    argValue("--preset", "fast"),
    "-crf",
    String(numeric("--crf", 18)),
    "-pix_fmt",
    "yuv420p",
    "-r",
    String(fps),
    "-g",
    String(fps),
    "-keyint_min",
    String(fps),
    "-sc_threshold",
    "0",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-t",
    String(baseMeta.duration),
    "-movflags",
    "+faststart",
    output,
  ];

  if (hasFlag("--dry-run")) {
    console.log(JSON.stringify({ command: "ffmpeg", args: ffmpegArgs }, null, 2));
    return;
  }
  run("ffmpeg", ffmpegArgs);
  console.log(
    JSON.stringify(
      {
        output,
        timing: { start, end, sourceStart, sourceEnd },
        placement: { position, x, y, width, marginX, marginY },
        base: baseMeta,
      },
      null,
      2,
    ),
  );
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
