#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const args = process.argv.slice(2);

function argValue(name, fallback = null) {
  const index = args.indexOf(name);
  if (index === -1 || index + 1 >= args.length) {
    return fallback;
  }
  return args[index + 1];
}

function hasFlag(name) {
  return args.includes(name);
}

function normalizeHex(value, fallback) {
  const raw = String(value || "").trim().replace(/^#/, "");
  const expanded = /^[0-9a-fA-F]{3}$/.test(raw)
    ? raw
        .split("")
        .map((part) => part + part)
        .join("")
    : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    if (fallback) {
      return normalizeHex(fallback);
    }
    throw new Error(`Invalid hex color: ${value}`);
  }
  return `#${expanded.toUpperCase()}`;
}

function hexToRgb(hex) {
  const normalized = normalizeHex(hex).slice(1);
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function rgbToHex(rgb) {
  return (
    "#" +
    [rgb.r, rgb.g, rgb.b]
      .map((value) => Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbString(hex, alpha) {
  const rgb = hexToRgb(hex);
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function mix(a, b, amount) {
  const left = hexToRgb(a);
  const right = hexToRgb(b);
  const t = Math.max(0, Math.min(1, amount));
  return rgbToHex({
    r: left.r + (right.r - left.r) * t,
    g: left.g + (right.g - left.g) * t,
    b: left.b + (right.b - left.b) * t,
  });
}

function rgbToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  const nr = r / 255;
  const ng = g / 255;
  const nb = b / 255;
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === nr) {
      h = (ng - nb) / d + (ng < nb ? 6 : 0);
    } else if (max === ng) {
      h = (nb - nr) / d + 2;
    } else {
      h = (nr - ng) / d + 4;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function hslToHex({ h, s, l }) {
  const hue = (((h % 360) + 360) % 360) / 360;
  let r = l;
  let g = l;
  let b = l;
  if (s !== 0) {
    const hueToRgb = (p, q, tValue) => {
      let t = tValue;
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hueToRgb(p, q, hue + 1 / 3);
    g = hueToRgb(p, q, hue);
    b = hueToRgb(p, q, hue - 1 / 3);
  }
  return rgbToHex({ r: r * 255, g: g * 255, b: b * 255 });
}

function rotateHue(hex, degrees) {
  const hsl = rgbToHsl(hex);
  return hslToHex({
    h: hsl.h + degrees,
    s: Math.max(0.46, hsl.s),
    l: Math.min(0.72, Math.max(0.5, hsl.l)),
  });
}

function luminance(hex) {
  const rgb = hexToRgb(hex);
  const parts = [rgb.r, rgb.g, rgb.b].map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return parts[0] * 0.2126 + parts[1] * 0.7152 + parts[2] * 0.0722;
}

function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}

function readableOn(background) {
  return contrastRatio("#FFFFFF", background) >= contrastRatio("#0F172A", background) ? "#FFFFFF" : "#0F172A";
}

function ensureContrast(foreground, background, fallbackLight = "#FFFFFF", fallbackDark = "#0F172A") {
  if (contrastRatio(foreground, background) >= 4.5) {
    return foreground;
  }
  return contrastRatio(fallbackLight, background) >= contrastRatio(fallbackDark, background) ? fallbackLight : fallbackDark;
}

function fontStack(value, fallback) {
  const text = String(value || fallback || "Inter, system-ui, sans-serif").trim();
  return text || "Inter, system-ui, sans-serif";
}

function normalizeProfile(profile) {
  const colors = profile.colors || {};
  const typography = profile.typography || {};
  const content = profile.content || {};
  const motion = profile.motion || {};

  const primary = normalizeHex(colors.primary || "#A855F7");
  const accent = normalizeHex(colors.accent || rotateHue(primary, 42));
  const background = normalizeHex(colors.background || mix(primary, "#050816", 0.84));
  const surface = normalizeHex(colors.surface || "#F8FAFC");
  const text = ensureContrast(normalizeHex(colors.text || "#0F172A"), surface);
  const muted = normalizeHex(colors.muted || mix(text, surface, 0.42));
  const captionStroke = normalizeHex(colors.captionStroke || background);
  const captionFill = ensureContrast(normalizeHex(colors.captionFill || readableOn(captionStroke)), captionStroke);
  const captionAccent = normalizeHex(colors.captionAccent || primary);
  const captionPill = normalizeHex(colors.captionPill || primary);

  return {
    brandName: String(profile.brandName || "Mareike Marketing Brand").trim(),
    styleIntent: Array.isArray(profile.styleIntent) ? profile.styleIntent.map(String) : [],
    colors: {
      primary,
      primaryLight: normalizeHex(colors.primaryLight || mix(primary, "#FFFFFF", 0.34)),
      primaryDark: normalizeHex(colors.primaryDark || mix(primary, "#050816", 0.58)),
      accent,
      accentSoft: normalizeHex(colors.accentSoft || mix(accent, "#FFFFFF", 0.5)),
      background,
      surface,
      text,
      muted,
      captionFill,
      captionStroke,
      captionAccent,
      captionPill,
    },
    typography: {
      bodyFontFamily: fontStack(typography.bodyFontFamily, "Inter, system-ui, sans-serif"),
      headingFontFamily: fontStack(typography.headingFontFamily, typography.bodyFontFamily || "Inter, system-ui, sans-serif"),
      captionFontFamily: fontStack(typography.captionFontFamily, typography.headingFontFamily || typography.bodyFontFamily || "Inter, system-ui, sans-serif"),
      captionFontWeight: Number.isFinite(Number(typography.captionFontWeight)) ? Number(typography.captionFontWeight) : 850,
    },
    motion: {
      gradientBaseColor: normalizeHex(motion.gradientBaseColor || primary),
      mood: String(motion.mood || "clear-premium"),
    },
    content: {
      ctaText: String(content.ctaText || "Naechsten Schritt starten"),
      ctaPill: String(content.ctaPill || ""),
      tone: Array.isArray(content.tone) ? content.tone.map(String) : [],
      noGoWords: Array.isArray(content.noGoWords) ? content.noGoWords.map(String) : [],
    },
    sources: Array.isArray(profile.sources) ? profile.sources : [],
    confidence: profile.confidence || {},
  };
}

function cssForBrand(profile) {
  const c = profile.colors;
  const t = profile.typography;
  return `/* Generated by Mareike Marketing from brand-profile.json. Do not edit by hand. */
:root,
[data-style-preset="mareike-brand"] {
  --vp-white: #FFFFFF;
  --vp-snow: ${c.surface};
  --vp-black: ${c.text};
  --vp-black-deep: ${c.background};
  --vp-slate: ${c.text};
  --vp-muted: ${c.muted};
  --vp-purple: ${c.primary};
  --vp-purple-soft: ${rgbString(c.primary, 0.22)};
  --vp-blue-soft: ${rgbString(c.accent, 0.22)};
  --vp-surface: ${rgbString(c.background, 0.76)};
  --vp-surface-bright: ${rgbString(c.surface, 0.92)};
  --vp-stroke: ${rgbString(c.surface, 0.16)};
  --vp-shadow: rgba(2, 6, 23, 0.48);
  --vp-brand-primary: ${c.primary};
  --vp-brand-primary-light: ${c.primaryLight};
  --vp-brand-primary-dark: ${c.primaryDark};
  --vp-brand-accent: ${c.accent};
  --vp-brand-accent-soft: ${c.accentSoft};
  --vp-body-font: ${t.bodyFontFamily};
  --vp-heading-font: ${t.headingFontFamily};
  --vp-caption-font: ${t.captionFontFamily};
  --vp-caption-fill: ${c.captionFill};
  --vp-caption-stroke: ${c.captionStroke};
  --vp-caption-accent: ${c.captionAccent};
  --vp-caption-pill: ${c.captionPill};
  --vp-caption-weight: ${t.captionFontWeight};
}

#vibeperform-caption-edit,
.vp-layer {
  font-family: var(--vp-body-font);
}

.caption-group {
  font-family: var(--vp-caption-font);
}

.vp-hook-title__inner,
.vp-system-frame__label,
.vp-definition-card__title,
.vp-url-card__title,
.vp-comparison-panel__title,
.vp-explainer-sequence__title {
  font-family: var(--vp-heading-font);
}

.persistent-grade {
  background:
    radial-gradient(circle at 82% 12%, ${rgbString(c.primary, 0.22)}, transparent 34%),
    radial-gradient(circle at 12% 28%, ${rgbString(c.accent, 0.14)}, transparent 34%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.16) 0%, rgba(2, 6, 23, 0.02) 32%, rgba(2, 6, 23, 0.18) 66%, rgba(2, 6, 23, 0.46) 100%);
}

.vp-shine {
  background:
    radial-gradient(circle at 70% 18%, ${rgbString(c.primary, 0.32)}, transparent 28%),
    radial-gradient(circle at 22% 72%, ${rgbString(c.accent, 0.18)}, transparent 34%);
}

.vp-progress-ribbon__bar {
  background: linear-gradient(90deg, ${c.accent}, ${c.primary});
}

.caption-word.pill::before {
  background: linear-gradient(180deg, ${c.primaryLight}, var(--vp-caption-pill));
}

.vp-definition-card__card {
  background:
    radial-gradient(circle at 18% 52%, ${rgbString(c.primary, 0.7)}, transparent 34%),
    linear-gradient(105deg, ${c.primaryDark} 0%, ${c.primary} 48%, ${c.accent} 100%);
}
`;
}

function previewHtml(profile, generatedCss) {
  const safeBrand = profile.brandName.replace(/[<>&"]/g, "");
  const intent = profile.styleIntent.length ? profile.styleIntent.join(" / ") : "klar / wiedererkennbar / social-ready";
  const ctaPill = profile.content.ctaPill || "mareike.marketing";
  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${safeBrand} Style Preview</title>
    <style>
      ${generatedCss}
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #111827;
        font-family: var(--vp-body-font);
      }
      .phone {
        width: 360px;
        height: 640px;
        position: relative;
        overflow: hidden;
        border-radius: 28px;
        color: var(--vp-white);
        background:
          radial-gradient(circle at 74% 10%, var(--vp-purple-soft), transparent 34%),
          radial-gradient(circle at 18% 78%, var(--vp-blue-soft), transparent 38%),
          var(--vp-black-deep);
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.4);
      }
      .hook {
        position: absolute;
        top: 44px;
        left: 24px;
        right: 24px;
        padding: 18px 20px;
        border-radius: 18px;
        background: var(--vp-surface);
        border: 1px solid var(--vp-stroke);
        font-family: var(--vp-heading-font);
        font-size: 28px;
        font-weight: 820;
        line-height: 0.98;
      }
      .hook span,
      .caption span {
        color: var(--vp-caption-accent);
      }
      .caption {
        position: absolute;
        left: 24px;
        right: 24px;
        top: 338px;
        font-family: var(--vp-caption-font);
        font-size: 42px;
        font-weight: var(--vp-caption-weight);
        line-height: 0.94;
        text-align: center;
        color: var(--vp-caption-fill);
        -webkit-text-stroke: 3px var(--vp-caption-stroke);
        paint-order: stroke fill;
        text-shadow: 0 7px 18px rgba(0, 0, 0, 0.38);
      }
      .proof {
        position: absolute;
        left: 26px;
        right: 26px;
        bottom: 112px;
        padding: 18px;
        border-radius: 18px;
        background: var(--vp-surface-bright);
        color: var(--vp-black);
      }
      .proof small {
        color: var(--vp-muted);
        font-weight: 760;
      }
      .proof strong {
        display: block;
        margin-top: 8px;
        color: var(--vp-purple);
        font-size: 38px;
        line-height: 0.95;
      }
      .cta {
        position: absolute;
        left: 24px;
        right: 24px;
        bottom: 30px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 16px;
        border-radius: 999px;
        background: var(--vp-surface-bright);
        color: var(--vp-black);
        font-weight: 780;
      }
      .cta span {
        padding: 10px 12px;
        border-radius: 999px;
        background: var(--vp-purple);
        color: var(--vp-white);
        font-size: 13px;
      }
      .meta {
        position: absolute;
        left: 26px;
        right: 26px;
        top: 160px;
        color: rgba(255, 255, 255, 0.72);
        font-size: 15px;
        line-height: 1.25;
      }
    </style>
  </head>
  <body>
    <main class="phone">
      <section class="hook">${safeBrand}<br /><span>Hook Card</span></section>
      <section class="meta">${intent}</section>
      <section class="caption">Deine <span>Marke</span><br />als Reel-System</section>
      <section class="proof"><small>Preview</small><strong>1 Stil</strong><div>Farben, Captions, Cards und CTA im gleichen System.</div></section>
      <section class="cta">${profile.content.ctaText}<span>${ctaPill}</span></section>
    </main>
  </body>
</html>
`;
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function writeText(path, body) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, body, "utf8");
}

async function maybePatchConfig(path, brand) {
  if (!path || hasFlag("--no-config")) {
    return false;
  }
  const config = await readJson(path);
  config.stylePreset = "mareike-brand";
  config.caption = {
    ...(config.caption || {}),
    fontFamily: brand.typography.captionFontFamily,
    fontWeight: brand.typography.captionFontWeight,
    accent: brand.colors.captionAccent,
    pill: brand.colors.captionPill,
    fill: brand.colors.captionFill,
  };
  if (Array.isArray(config.layers)) {
    config.layers = config.layers.map((layer) => {
      if (!layer || typeof layer !== "object") {
        return layer;
      }
      if (layer.type === "premium-gradient-background" || layer.type === "premium-gradient-card") {
        return {
          ...layer,
          baseColor: layer.baseColor || brand.motion.gradientBaseColor,
          backgroundColor: layer.backgroundColor || brand.colors.background,
        };
      }
      if (layer.type === "cta-lower-third") {
        const defaultTexts = new Set(["", "KI Workshop anfragen"]);
        const defaultPills = new Set(["", "vibeperform.com"]);
        return {
          ...layer,
          text: defaultTexts.has(String(layer.text || "")) ? brand.content.ctaText : layer.text,
          pill: defaultPills.has(String(layer.pill || "")) ? brand.content.ctaPill : layer.pill,
        };
      }
      return layer;
    });
  }
  await writeText(path, JSON.stringify(config, null, 2) + "\n");
  return true;
}

async function main() {
  const profilePath = argValue("--profile", ".mareike-marketing/brand-profile.json");
  const cssPath = argValue("--out", "brand.generated.css");
  const configPath = argValue("--config");
  const previewPath = argValue("--preview");
  const writeProfilePath = argValue("--write-profile");

  const rawProfile = await readJson(resolve(profilePath));
  const brand = normalizeProfile(rawProfile);
  const css = cssForBrand(brand);

  await writeText(resolve(cssPath), css);
  if (writeProfilePath) {
    await writeText(resolve(writeProfilePath), JSON.stringify(brand, null, 2) + "\n");
  }
  const patched = await maybePatchConfig(configPath ? resolve(configPath) : null, brand);
  if (previewPath) {
    await writeText(resolve(previewPath), previewHtml(brand, css));
  }

  console.log(`Wrote ${cssPath}`);
  if (patched) {
    console.log(`Updated ${configPath}`);
  }
  if (previewPath) {
    console.log(`Wrote ${previewPath}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
