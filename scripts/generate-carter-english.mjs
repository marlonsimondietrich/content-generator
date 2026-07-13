#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, renameSync, statSync } from "node:fs";
import { homedir, platform } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const REPO = "cstr/vibevoice-realtime-0.5b-GGUF";
const BASE_MODEL = "vibevoice-realtime-0.5b-q4_k.gguf";
const CARTER_VOICE = "vibevoice-voice-en-Carter_man.gguf";
const args = process.argv.slice(2);

function value(name, fallback = null) {
  const index = args.indexOf(name);
  return index >= 0 && index + 1 < args.length ? args[index + 1] : fallback;
}

function flag(name) {
  return args.includes(name);
}

function commandExists(command) {
  return spawnSync("sh", ["-c", `command -v "$1" >/dev/null 2>&1`, "sh", command]).status === 0;
}

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, {
    encoding: "utf8",
    env: options.env || process.env,
    stdio: options.capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });
  if (result.status !== 0) {
    const detail = options.capture ? result.stderr.trim() : "";
    throw new Error(`${command} failed${detail ? `: ${detail}` : ""}`);
  }
  return options.capture ? result.stdout : "";
}

function validFile(path) {
  return existsSync(path) && statSync(path).isFile() && statSync(path).size > 0;
}

function download(filename, modelDir) {
  const destination = join(modelDir, filename);
  if (validFile(destination)) return destination;

  mkdirSync(modelDir, { recursive: true });
  console.log(`Missing ${filename}; downloading from https://huggingface.co/${REPO} ...`);

  if (commandExists("hf")) {
    run("hf", ["download", REPO, filename, "--local-dir", modelDir]);
  } else if (commandExists("curl")) {
    const partial = `${destination}.part`;
    const url = `https://huggingface.co/${REPO}/resolve/main/${filename}?download=true`;
    run("curl", ["-fL", "--retry", "3", "--retry-delay", "2", "-o", partial, url]);
    renameSync(partial, destination);
  } else {
    throw new Error("Cannot download the Carter models: install the Hugging Face `hf` CLI or curl.");
  }

  if (!validFile(destination)) {
    throw new Error(`Download finished without a usable file: ${destination}`);
  }
  return destination;
}

function locateRuntime() {
  const explicit = value("--crispasr-bin", process.env.CRISPASR_BIN || "");
  if (explicit) {
    const path = resolve(explicit);
    if (!validFile(path)) throw new Error(`CrispASR binary not found: ${path}`);
    return path;
  }
  if (commandExists("crispasr")) return "crispasr";
  throw new Error("CrispASR is required. Set CRISPASR_BIN or pass --crispasr-bin /path/to/crispasr.");
}

function probeDuration(output) {
  if (!commandExists("ffprobe")) return null;
  const raw = run(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", output],
    { capture: true },
  ).trim();
  const duration = Number(raw);
  return Number.isFinite(duration) ? duration : null;
}

function usage() {
  console.log(`Usage:
  node scripts/generate-carter-english.mjs --text-file source/voiceover-en.txt --output source/voiceover-carter.wav
  node scripts/generate-carter-english.mjs --text "Short English test." --output /tmp/carter-test.wav --test
  node scripts/generate-carter-english.mjs --download-only
  node scripts/generate-carter-english.mjs --check-models

Options:
  --model-dir DIR       default: $MAREIKE_VIBEVOICE_MODEL_DIR or ~/.cache/mareike-marketing/vibevoice
  --crispasr-bin PATH   default: $CRISPASR_BIN or crispasr on PATH
  --steps NUMBER        default: 20; --test defaults to 10
  --test                use the quicker 10-step test pass unless --steps is set
  --download-only       download missing Carter/base models, then exit
  --check-models        verify local model files without downloading

Missing model files are downloaded automatically from:
  https://huggingface.co/${REPO}`);
}

function main() {
  if (flag("--help")) return usage();

  const modelDir = resolve(
    value(
      "--model-dir",
      process.env.MAREIKE_VIBEVOICE_MODEL_DIR || join(homedir(), ".cache", "mareike-marketing", "vibevoice"),
    ),
  );
  const basePath = join(modelDir, BASE_MODEL);
  const voicePath = join(modelDir, CARTER_VOICE);

  if (flag("--check-models")) {
    const missing = [basePath, voicePath].filter((path) => !validFile(path));
    if (missing.length) {
      console.error(`Missing Carter model files:\n${missing.join("\n")}`);
      process.exitCode = 2;
      return;
    }
    console.log(`Carter model files are available in ${modelDir}`);
    return;
  }

  const model = download(BASE_MODEL, modelDir);
  const voice = download(CARTER_VOICE, modelDir);
  if (flag("--download-only")) {
    console.log(`Carter model files are ready in ${modelDir}`);
    return;
  }

  const inlineText = value("--text");
  const textFile = value("--text-file");
  if ((!inlineText && !textFile) || (inlineText && textFile)) {
    throw new Error("Provide exactly one of --text or --text-file.");
  }
  const text = inlineText || readFileSync(resolve(textFile), "utf8").trim();
  if (!text) throw new Error("The English TTS script is empty.");

  const outputArg = value("--output");
  if (!outputArg) throw new Error("Missing required argument: --output");
  const output = resolve(outputArg);
  mkdirSync(dirname(output), { recursive: true });

  const rawSteps = value("--steps", flag("--test") ? "10" : "20");
  const steps = Number(rawSteps);
  if (!Number.isInteger(steps) || steps < 1) throw new Error(`Invalid --steps value: ${rawSteps}`);

  const crispasr = locateRuntime();
  const env = { ...process.env };
  if (!env.VIBEVOICE_VAE_BACKEND && platform() === "darwin") env.VIBEVOICE_VAE_BACKEND = "metal";

  run(
    crispasr,
    [
      "--backend",
      "vibevoice-tts",
      "-m",
      model,
      "--voice",
      voice,
      "--tts",
      text,
      "--tts-steps",
      String(steps),
      "--tts-trim-silence",
      "--tts-output",
      output,
    ],
    { env },
  );

  if (!validFile(output)) throw new Error(`Carter TTS did not create a usable output: ${output}`);
  const duration = probeDuration(output);
  console.log(`Carter English TTS ready: ${output}${duration === null ? "" : ` (${duration.toFixed(3)}s)`}`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
