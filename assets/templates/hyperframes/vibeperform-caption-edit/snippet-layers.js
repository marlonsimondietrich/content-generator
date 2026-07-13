(function () {
  function safeText(value, fallback) {
    return String(value || fallback || "");
  }

  function numberOr(value, fallback) {
    var numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : fallback;
  }

  function createElement(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (text) {
      el.textContent = text;
    }
    return el;
  }

  function createImage(src, className, alt) {
    var img = createElement("img", className);
    img.alt = safeText(alt);
    img.decoding = "sync";
    img.loading = "eager";
    if (src) {
      img.src = src;
      img.onerror = function () {
        img.setAttribute("data-missing-asset", "true");
        console.warn("[snippet-layer] could not load image asset: " + src);
      };
    } else {
      img.setAttribute("data-missing-asset", "true");
    }
    return img;
  }

  function createSvgElement(tag, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (key) {
      el.setAttribute(key, attrs[key]);
    });
    return el;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function hexToRgb(hex) {
    var normalized = safeText(hex, "#a855f7").replace("#", "").trim();
    if (normalized.length === 3) {
      normalized = normalized
        .split("")
        .map(function (part) {
          return part + part;
        })
        .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
      normalized = "a855f7";
    }
    return {
      r: parseInt(normalized.slice(0, 2), 16),
      g: parseInt(normalized.slice(2, 4), 16),
      b: parseInt(normalized.slice(4, 6), 16),
    };
  }

  function rgbString(rgb, alpha) {
    return "rgba(" + Math.round(rgb.r) + ", " + Math.round(rgb.g) + ", " + Math.round(rgb.b) + ", " + alpha + ")";
  }

  function mixColor(a, b, amount) {
    var t = clamp(amount, 0, 1);
    return {
      r: a.r + (b.r - a.r) * t,
      g: a.g + (b.g - a.g) * t,
      b: a.b + (b.b - a.b) * t,
    };
  }

  function toneFromBase(base, index, total) {
    var color = hexToRgb(base);
    var white = { r: 255, g: 255, b: 255 };
    var black = { r: 5, g: 8, b: 22 };
    var ratio = total <= 1 ? 0 : index / (total - 1);
    if (index === 0) {
      return mixColor(color, black, 0.22);
    }
    return mixColor(color, white, 0.16 + ratio * 0.48);
  }

  function applyPlacement(el, layer) {
    ["top", "right", "bottom", "left", "width", "height"].forEach(function (key) {
      if (layer[key] !== undefined) {
        el.style[key] = typeof layer[key] === "number" ? layer[key] + "px" : String(layer[key]);
      }
    });
  }

  function appendLayer(stage, layer, className) {
    var el = createElement("div", "vp-layer " + className);
    el.id = layer.id || className + "-" + stage.children.length;
    el.setAttribute("data-layout-allow-overflow", "");
    applyPlacement(el, layer);
    stage.appendChild(el);
    return el;
  }

  function textWithAccent(parent, text, accent) {
    var normalized = safeText(text);
    var accentText = safeText(accent);
    if (!accentText || normalized.indexOf(accentText) === -1) {
      parent.textContent = normalized;
      return;
    }

    var before = normalized.slice(0, normalized.indexOf(accentText));
    var after = normalized.slice(normalized.indexOf(accentText) + accentText.length);
    parent.appendChild(document.createTextNode(before));
    parent.appendChild(createElement("span", "vp-hook-title__accent", accentText));
    parent.appendChild(document.createTextNode(after));
  }

  function addOptionalText(parent, className, value) {
    var text = safeText(value);
    if (!text) {
      return null;
    }
    var el = createElement("div", className, text);
    parent.appendChild(el);
    return el;
  }

  function mountShine(stage, layer) {
    return appendLayer(stage, layer, "vp-shine");
  }

  function mountHookTitle(stage, layer) {
    var el = appendLayer(stage, layer, "vp-hook-title");
    var inner = createElement("div", "vp-hook-title__inner");
    textWithAccent(inner, layer.text || "KI Beratung, die umgesetzt wird", layer.accent || "umgesetzt");
    el.appendChild(inner);
    return el;
  }

  function mountProcessSteps(stage, layer) {
    var el = appendLayer(stage, layer, "vp-process-steps");
    var steps = Array.isArray(layer.steps) && layer.steps.length ? layer.steps : ["Trend", "Marke", "Idee", "Script"];
    var visibleSteps = steps.slice(0, 4);
    el.style.setProperty("--vp-step-count", String(Math.max(1, visibleSteps.length)));
    el.setAttribute("data-step-count", String(visibleSteps.length));
    visibleSteps.forEach(function (step, index) {
      var item = createElement("div", "vp-step");
      item.appendChild(createElement("span", "vp-step__index", "0" + (index + 1)));
      item.appendChild(createElement("span", "vp-step__label", safeText(step)));
      el.appendChild(item);
    });
    return el;
  }

  function mountProofMetric(stage, layer) {
    var el = appendLayer(stage, layer, "vp-proof-metric");
    el.appendChild(createElement("div", "vp-proof-metric__label", layer.label || "Proof"));
    el.appendChild(createElement("div", "vp-proof-metric__value", layer.value || "3x"));
    el.appendChild(createElement("div", "vp-proof-metric__detail", layer.detail || "schneller vom Rohmaterial zum Reel"));
    return el;
  }

  function mountScreenCallout(stage, layer) {
    var el = appendLayer(stage, layer, "vp-screen-callout");
    el.appendChild(createElement("div", "vp-screen-callout__eyebrow", layer.eyebrow || "Workflow"));
    el.appendChild(createElement("div", "vp-screen-callout__text", layer.text || "Erst Strategie, dann Aufnahme, dann Edit."));
    return el;
  }

  function mountSecurityBadge(stage, layer) {
    var el = appendLayer(stage, layer, "vp-security-badge");
    el.appendChild(createElement("div", "vp-security-badge__icon", layer.icon || "S"));
    el.appendChild(createElement("div", "vp-security-badge__text", layer.text || "Datenschutz und Sicherheit mitgedacht"));
    return el;
  }

  function mountCtaLowerThird(stage, layer) {
    var el = appendLayer(stage, layer, "vp-cta-lower-third");
    el.appendChild(createElement("div", "vp-cta-lower-third__text", layer.text || "KI Workshop anfragen"));
    el.appendChild(createElement("div", "vp-cta-lower-third__pill", layer.pill || "vibeperform.com"));
    return el;
  }

  function mountMiniNote(stage, layer) {
    var el = appendLayer(stage, layer, "vp-mini-note");
    el.textContent = layer.text || "Unabhaengig beraten. Vor Ort analysieren. Umsetzbar liefern.";
    return el;
  }

  function mountProgressRibbon(stage, layer) {
    var el = appendLayer(stage, layer, "vp-progress-ribbon");
    el.appendChild(createElement("div", "vp-progress-ribbon__bar"));
    return el;
  }

  function mountPremiumGradient(stage, layer) {
    var isBackground = layer.type === "premium-gradient-background" || layer.fullBleed === true;
    var el = appendLayer(stage, layer, "vp-premium-gradient" + (isBackground ? " vp-premium-gradient--background" : " vp-premium-gradient--card"));
    var baseColor = layer.baseColor || layer.color || "#a855f7";
    var toneCount = Math.max(3, Math.min(5, Math.round(numberOr(layer.toneCount, 4))));
    var blurRadius = numberOr(layer.blurRadius, isBackground ? 120 : 90);
    var frame = createElement("div", "vp-premium-gradient__frame");
    var blobs = createElement("div", "vp-premium-gradient__blobs");
    var caption = safeText(layer.caption || layer.label);
    var direction = layer.direction || "bottom-right";
    var presets = {
      "bottom-right": [
        [-18, 52, 88, 42, -18],
        [8, 40, 86, 48, -8],
        [28, 53, 82, 46, 12],
        [48, 68, 68, 42, 20],
        [58, 24, 54, 34, -10],
      ],
      "top-left": [
        [-18, -8, 82, 42, 18],
        [2, 8, 80, 44, 8],
        [22, 20, 78, 42, -12],
        [38, 36, 70, 40, -20],
        [58, 58, 54, 34, 10],
      ],
      center: [
        [10, 24, 88, 44, -12],
        [0, 40, 92, 46, 6],
        [26, 44, 80, 44, 18],
        [16, 58, 72, 38, -18],
        [42, 16, 56, 34, 8],
      ],
    };
    var layout = presets[direction] || presets["bottom-right"];

    frame.style.setProperty("--vp-pg-radius", numberOr(layer.cardRadius, isBackground ? 0 : 42) + "px");
    frame.style.setProperty("--vp-pg-blur", blurRadius + "px");
    frame.style.setProperty("--vp-pg-bg", layer.backgroundColor || "#050816");
    frame.style.setProperty("--vp-pg-glow", rgbString(toneFromBase(baseColor, toneCount - 1, toneCount), numberOr(layer.glowOpacity, 0.42)));
    frame.setAttribute("data-layout-allow-overflow", "");

    if (isBackground) {
      frame.setAttribute("data-full-bleed", "true");
    }

    for (var index = 0; index < toneCount; index += 1) {
      var spec = layout[index] || layout[layout.length - 1];
      var blob = createElement("div", "vp-premium-gradient__blob");
      blob.style.left = spec[0] + "%";
      blob.style.top = spec[1] + "%";
      blob.style.width = spec[2] + "%";
      blob.style.height = spec[3] + "%";
      blob.style.transform = "rotate(" + spec[4] + "deg)";
      blob.style.background = rgbString(toneFromBase(baseColor, index, toneCount), index === 0 ? 0.92 : 0.86);
      blob.style.setProperty("--vp-pg-drift-x", (index % 2 === 0 ? 1 : -1) * numberOr(layer.driftAmount, isBackground ? 34 : 24) + "px");
      blob.style.setProperty("--vp-pg-drift-y", (index % 2 === 0 ? -1 : 1) * numberOr(layer.driftAmount, isBackground ? 34 : 24) * 0.62 + "px");
      blobs.appendChild(blob);
    }

    frame.appendChild(blobs);
    if (caption) {
      var copy = createElement("div", "vp-premium-gradient__caption");
      copy.textContent = caption;
      frame.appendChild(copy);
    }
    el.appendChild(frame);
    return el;
  }

  function mountSystemFrame(stage, layer) {
    var el = appendLayer(stage, layer, "vp-system-frame");
    var svg = createSvgElement("svg", { viewBox: "0 0 420 420", class: "vp-system-frame__svg", "aria-hidden": "true" });
    var ring = createSvgElement("circle", { class: "vp-system-frame__ring", cx: "210", cy: "210", r: "132", pathLength: "1" });
    var diamond = createSvgElement("path", { class: "vp-system-frame__diamond", d: "M210 56 L364 210 L210 364 L56 210 Z", pathLength: "1" });
    svg.appendChild(ring);
    svg.appendChild(diamond);

    var points = [
      [210, 78],
      [302, 118],
      [342, 210],
      [302, 302],
      [210, 342],
      [118, 302],
      [78, 210],
      [118, 118],
    ];
    points.forEach(function (point) {
      svg.appendChild(createSvgElement("circle", { class: "vp-system-frame__anchor", cx: point[0], cy: point[1], r: "6" }));
    });

    var textWrap = createElement("div", "vp-system-frame__text");
    textWrap.appendChild(createElement("div", "vp-system-frame__label", layer.label || "With a system"));
    if (layer.detail) {
      textWrap.appendChild(createElement("div", "vp-system-frame__detail", layer.detail));
    }
    el.appendChild(svg);
    el.appendChild(textWrap);
    return el;
  }

  function mountDefinitionCard(stage, layer) {
    var el = appendLayer(stage, layer, "vp-definition-card");
    var card = createElement("div", "vp-definition-card__card");
    card.appendChild(createElement("div", "vp-definition-card__shine"));
    card.appendChild(createElement("div", "vp-definition-card__icon"));
    var copy = createElement("div", "vp-definition-card__copy");
    copy.appendChild(createElement("div", "vp-definition-card__title", layer.title || "Form"));
    copy.appendChild(createElement("div", "vp-definition-card__detail", layer.detail || "Defines focus"));
    card.appendChild(copy);
    el.appendChild(card);
    return el;
  }

  function mountCalloutMap(stage, layer) {
    var el = appendLayer(stage, layer, "vp-callout-map");
    var svg = createSvgElement("svg", { viewBox: "0 0 960 520", class: "vp-callout-map__svg", "aria-hidden": "true" });
    var paths = [
      "M120 110 C220 20 300 28 370 118",
      "M470 170 C520 265 625 270 690 178",
      "M220 390 C340 278 470 318 558 390",
      "M710 368 C800 320 870 258 890 116",
    ];
    paths.forEach(function (path, index) {
      svg.appendChild(createSvgElement("path", { class: "vp-callout-map__path", d: path, pathLength: "1" }));
      var dot = [
        [120, 110],
        [690, 178],
        [558, 390],
        [890, 116],
      ][index];
      svg.appendChild(createSvgElement("circle", { class: "vp-callout-map__dot", cx: dot[0], cy: dot[1], r: "5" }));
    });
    el.appendChild(svg);

    var items = Array.isArray(layer.items) && layer.items.length ? layer.items : ["Build structure", "Create rhythm", "Shape meaning"];
    var positions = [
      ["8%", "20%"],
      ["54%", "18%"],
      ["20%", "68%"],
      ["63%", "63%"],
    ];
    items.slice(0, 4).forEach(function (item, index) {
      var pill = createElement("div", "vp-callout-map__pill");
      pill.style.left = positions[index][0];
      pill.style.top = positions[index][1];
      pill.appendChild(createElement("span", "vp-callout-map__spark"));
      pill.appendChild(createElement("span", "vp-callout-map__text", safeText(item)));
      el.appendChild(pill);
    });
    return el;
  }

  function mountDotToChart(stage, layer) {
    var el = appendLayer(stage, layer, "vp-dot-to-chart");
    var label = createElement("div", "vp-dot-to-chart__label", layer.label || "Focus organizes motion");
    var svg = createSvgElement("svg", { viewBox: "0 0 860 420", class: "vp-dot-to-chart__svg", "aria-hidden": "true" });
    var values = Array.isArray(layer.values) && layer.values.length ? layer.values : [0.18, 0.28, 0.46, 0.64, 0.86];
    values.slice(0, 7).forEach(function (value, index) {
      var x = 110 + index * 105;
      var y = 310 - value * 220;
      svg.appendChild(createSvgElement("line", { class: "vp-dot-to-chart__stem", x1: x, y1: "310", x2: x, y2: y }));
      svg.appendChild(createSvgElement("circle", { class: "vp-dot-to-chart__dot", cx: x, cy: y, r: "6" }));
    });
    svg.appendChild(createSvgElement("path", { class: "vp-dot-to-chart__arc", d: "M110 278 C190 152 300 152 382 276", pathLength: "1" }));
    el.appendChild(svg);
    el.appendChild(label);
    return el;
  }

  function mountVisualAsset(stage, layer) {
    var el = appendLayer(stage, layer, "vp-visual-asset");
    el.setAttribute("data-fit", layer.fit || "cover");
    if (layer.frame === false) {
      el.setAttribute("data-unframed", "true");
    }
    var media = createElement("div", "vp-visual-asset__media");
    var img = createImage(layer.src, "vp-visual-asset__image", layer.alt || layer.label);
    img.style.objectFit = layer.fit || "cover";
    img.style.objectPosition = layer.objectPosition || "center";
    media.appendChild(img);
    if (!layer.src) {
      media.appendChild(createElement("div", "vp-visual-asset__placeholder", layer.placeholder || "Add local visual asset"));
    }
    el.appendChild(media);
    if (layer.label || layer.detail || layer.callout) {
      var copy = createElement("div", "vp-visual-asset__copy");
      addOptionalText(copy, "vp-visual-asset__label", layer.label || layer.callout);
      addOptionalText(copy, "vp-visual-asset__detail", layer.detail);
      el.appendChild(copy);
    }
    return el;
  }

  function mountUrlCard(stage, layer) {
    var el = appendLayer(stage, layer, "vp-url-card");
    var top = createElement("div", "vp-url-card__top");
    if (layer.faviconSrc) {
      top.appendChild(createImage(layer.faviconSrc, "vp-url-card__favicon", "Favicon"));
    } else {
      top.appendChild(createElement("div", "vp-url-card__favicon vp-url-card__favicon--fallback", ">"));
    }
    var meta = createElement("div", "vp-url-card__meta");
    addOptionalText(meta, "vp-url-card__label", layer.label || "Source");
    addOptionalText(meta, "vp-url-card__url", layer.displayUrl || layer.url);
    top.appendChild(meta);
    el.appendChild(top);

    if (layer.screenshotSrc) {
      var shot = createElement("div", "vp-url-card__screenshot");
      shot.appendChild(createImage(layer.screenshotSrc, "vp-url-card__screenshot-image", layer.title || layer.url));
      el.appendChild(shot);
    }

    var body = createElement("div", "vp-url-card__body");
    addOptionalText(body, "vp-url-card__title", layer.title || layer.url || "Page reference");
    addOptionalText(body, "vp-url-card__detail", layer.detail);
    el.appendChild(body);
    return el;
  }

  function mountHtmlCapture(stage, layer) {
    var el = appendLayer(stage, layer, "vp-html-capture");
    var media = createElement("div", "vp-html-capture__media");
    if (layer.allowIframe && layer.htmlSrc) {
      var iframe = createElement("iframe", "vp-html-capture__iframe");
      iframe.src = layer.htmlSrc;
      iframe.setAttribute("title", safeText(layer.title || "HTML capture"));
      iframe.setAttribute("sandbox", "");
      media.appendChild(iframe);
    } else {
      media.appendChild(createImage(layer.screenshotSrc, "vp-html-capture__image", layer.title || "HTML snapshot"));
      if (!layer.screenshotSrc) {
        media.appendChild(createElement("div", "vp-html-capture__placeholder", layer.placeholder || "Capture HTML to a local PNG first"));
      }
    }
    el.appendChild(media);
    if (layer.title || layer.detail) {
      var copy = createElement("div", "vp-html-capture__copy");
      addOptionalText(copy, "vp-html-capture__title", layer.title);
      addOptionalText(copy, "vp-html-capture__detail", layer.detail);
      el.appendChild(copy);
    }
    return el;
  }

  function mountExplainerSequence(stage, layer) {
    var el = appendLayer(stage, layer, "vp-explainer-sequence");
    addOptionalText(el, "vp-explainer-sequence__title", layer.title);
    addOptionalText(el, "vp-explainer-sequence__detail", layer.detail);
    var list = createElement("div", "vp-explainer-sequence__items");
    var steps = Array.isArray(layer.steps) && layer.steps.length ? layer.steps : ["Input", "Structure", "Output"];
    steps.slice(0, 5).forEach(function (step, index) {
      var item = createElement("div", "vp-explainer-sequence__item");
      item.appendChild(createElement("div", "vp-explainer-sequence__index", String(index + 1).padStart(2, "0")));
      if (typeof step === "string") {
        item.appendChild(createElement("div", "vp-explainer-sequence__text", step));
      } else {
        item.appendChild(createElement("div", "vp-explainer-sequence__text", safeText(step.title || step.label || "Step")));
        addOptionalText(item, "vp-explainer-sequence__subtext", step.detail);
      }
      list.appendChild(item);
    });
    el.appendChild(list);
    return el;
  }

  function mountComparisonPanel(stage, layer) {
    var el = appendLayer(stage, layer, "vp-comparison-panel");
    var items = [
      { key: "before", fallback: "Before" },
      { key: "after", fallback: "After" },
    ];
    items.forEach(function (itemSpec) {
      var data = layer[itemSpec.key] || {};
      var panel = createElement("div", "vp-comparison-panel__item vp-comparison-panel__item--" + itemSpec.key);
      addOptionalText(panel, "vp-comparison-panel__eyebrow", data.eyebrow || itemSpec.fallback);
      if (data.imageSrc) {
        var media = createElement("div", "vp-comparison-panel__media");
        media.appendChild(createImage(data.imageSrc, "vp-comparison-panel__image", data.title || itemSpec.fallback));
        panel.appendChild(media);
      }
      addOptionalText(panel, "vp-comparison-panel__title", data.title || data.label);
      addOptionalText(panel, "vp-comparison-panel__detail", data.detail);
      el.appendChild(panel);
    });
    if (layer.label) {
      el.appendChild(createElement("div", "vp-comparison-panel__label", layer.label));
    }
    return el;
  }

  var renderers = {
    "background-shine": mountShine,
    "hook-title": mountHookTitle,
    "process-steps": mountProcessSteps,
    "proof-metric": mountProofMetric,
    "screen-callout": mountScreenCallout,
    "security-badge": mountSecurityBadge,
    "cta-lower-third": mountCtaLowerThird,
    "mini-note": mountMiniNote,
    "progress-ribbon": mountProgressRibbon,
    "premium-gradient-background": mountPremiumGradient,
    "premium-gradient-card": mountPremiumGradient,
    "system-frame": mountSystemFrame,
    "definition-card": mountDefinitionCard,
    "callout-map": mountCalloutMap,
    "dot-to-chart": mountDotToChart,
    "visual-asset": mountVisualAsset,
    "url-card": mountUrlCard,
    "html-capture": mountHtmlCapture,
    "explainer-sequence": mountExplainerSequence,
    "comparison-panel": mountComparisonPanel,
  };

  function animateStandardLayer(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 2.4);
    var enterDuration = Math.min(0.42, Math.max(0.18, (end - start) * 0.18));
    var exitAt = Math.max(start + 0.12, end - 0.18);

    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(
      el,
      { opacity: 0, y: numberOr(layer.enterY, 26), scale: numberOr(layer.enterScale, 0.96), filter: "blur(5px)" },
      { opacity: numberOr(layer.opacity, 1), y: 0, scale: 1, filter: "blur(0px)", duration: enterDuration, ease: "power3.out" },
      start,
    );
    tl.to(el, { opacity: 0, y: numberOr(layer.exitY, -12), scale: 0.98, duration: 0.16, ease: "power2.in" }, exitAt);
    tl.set(el, { visibility: "hidden" }, end);
  }

  function animateShine(tl, layer, el, duration) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, duration);
    var cycle = 3.2;
    var repeats = Math.max(0, Math.ceil((end - start) / cycle) - 1);

    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0 }, { opacity: numberOr(layer.opacity, 0.82), duration: 0.6, ease: "power2.out" }, start);
    tl.to(el, { x: 30, y: -18, scale: 1.06, duration: cycle, repeat: repeats, yoyo: true, ease: "sine.inOut" }, start);
    tl.to(el, { opacity: 0, duration: 0.4, ease: "power2.in" }, Math.max(start, end - 0.4));
    tl.set(el, { visibility: "hidden" }, end);
  }

  function animateProgress(tl, layer, el, duration) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, duration);
    var bar = el.querySelector(".vp-progress-ribbon__bar");
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.22, ease: "power3.out" }, start);
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: Math.max(0.2, end - start), ease: "none" }, start);
    tl.to(el, { opacity: 0, y: -10, duration: 0.14, ease: "power2.in" }, Math.max(start, end - 0.14));
    tl.set(el, { visibility: "hidden" }, end);
  }

  function animatePremiumGradient(tl, layer, el, duration) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, duration);
    var frame = el.querySelector(".vp-premium-gradient__frame");
    var blobs = el.querySelectorAll(".vp-premium-gradient__blob");
    var copy = el.querySelector(".vp-premium-gradient__caption");
    var cycle = numberOr(layer.animationDuration, 6);
    var repeats = Math.max(0, Math.ceil((end - start) / cycle) - 1);
    var pulse = numberOr(layer.pulseAmount, 0.06);

    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, filter: "blur(10px)" }, { opacity: numberOr(layer.opacity, 1), filter: "blur(0px)", duration: 0.7, ease: "power2.out" }, start);
    tl.fromTo(frame, { scale: numberOr(layer.enterScale, 1) }, { scale: 1, duration: 0.9, ease: "power2.out" }, start);
    blobs.forEach(function (blob, index) {
      tl.to(
        blob,
        {
          x: blob.style.getPropertyValue("--vp-pg-drift-x"),
          y: blob.style.getPropertyValue("--vp-pg-drift-y"),
          scale: 1 + pulse + index * 0.012,
          duration: cycle + index * 0.35,
          repeat: repeats,
          yoyo: true,
          ease: "sine.inOut",
        },
        start + index * 0.08,
      );
    });
    if (copy) {
      tl.fromTo(copy, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.46, ease: "power2.out" }, start + 0.22);
    }
    tl.to(el, { opacity: 0, filter: "blur(10px)", duration: 0.38, ease: "power2.in" }, Math.max(start, end - 0.38));
    tl.set(el, { visibility: "hidden" }, end);
  }

  function hideLayerAtEnd(tl, el, start, end) {
    tl.to(el, { opacity: 0, filter: "blur(8px)", duration: 0.2, ease: "power2.in" }, Math.max(start, end - 0.2));
    tl.set(el, { visibility: "hidden" }, end);
  }

  function animateSystemFrame(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 2.8);
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, scale: 0.9, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.38, ease: "power3.out" }, start);
    tl.fromTo(el.querySelector(".vp-system-frame__ring"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, start + 0.08);
    tl.fromTo(el.querySelectorAll(".vp-system-frame__anchor"), { scale: 0, opacity: 0, transformOrigin: "center" }, { scale: 1, opacity: 1, duration: 0.24, stagger: 0.045, ease: "back.out(2)" }, start + 0.28);
    tl.fromTo(el.querySelector(".vp-system-frame__text"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" }, start + 0.45);
    tl.to(el.querySelector(".vp-system-frame__ring"), { opacity: 0.35, scale: 0.98, transformOrigin: "center", duration: 0.46, ease: "sine.inOut" }, start + 1.35);
    tl.fromTo(el.querySelector(".vp-system-frame__diamond"), { opacity: 0, strokeDashoffset: 1, rotation: -24, transformOrigin: "center" }, { opacity: 1, strokeDashoffset: 0, rotation: 0, duration: 0.7, ease: "power2.out" }, start + 1.28);
    tl.to(el.querySelector(".vp-system-frame__svg"), { rotation: 8, scale: 1.04, transformOrigin: "center", duration: Math.max(0.6, end - start - 1.6), ease: "sine.inOut" }, start + 1.5);
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateDefinitionCard(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 2.3);
    var card = el.querySelector(".vp-definition-card__card");
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 30, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.28, ease: "power3.out" }, start);
    tl.fromTo(card, { scaleX: 0.12, scaleY: 0.78, borderRadius: 999, transformOrigin: "left center" }, { scaleX: 1, scaleY: 1, borderRadius: 22, duration: 0.5, ease: "power3.out" }, start + 0.05);
    tl.fromTo(el.querySelector(".vp-definition-card__shine"), { xPercent: -130 }, { xPercent: 145, duration: 0.82, ease: "power2.out" }, start + 0.18);
    tl.fromTo(el.querySelector(".vp-definition-card__icon"), { opacity: 0, scale: 0.4, rotation: -40 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.34, ease: "back.out(2)" }, start + 0.32);
    tl.fromTo(el.querySelector(".vp-definition-card__copy"), { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.34, ease: "power2.out" }, start + 0.42);
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateCalloutMap(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 3.2);
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, start);
    tl.fromTo(el.querySelectorAll(".vp-callout-map__path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.86, stagger: 0.1, ease: "power2.out" }, start + 0.12);
    tl.fromTo(el.querySelectorAll(".vp-callout-map__dot"), { opacity: 0, scale: 0, transformOrigin: "center" }, { opacity: 1, scale: 1, duration: 0.22, stagger: 0.08, ease: "back.out(2)" }, start + 0.32);
    tl.fromTo(el.querySelectorAll(".vp-callout-map__pill"), { opacity: 0, y: 18, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.34, stagger: 0.12, ease: "power3.out" }, start + 0.4);
    tl.to(el.querySelectorAll(".vp-callout-map__pill"), { y: -8, duration: Math.max(0.8, end - start - 1.2), stagger: 0.06, yoyo: true, repeat: 1, ease: "sine.inOut" }, start + 1.05);
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateDotToChart(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 2.7);
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }, start);
    tl.fromTo(el.querySelectorAll(".vp-dot-to-chart__dot"), { opacity: 0, scale: 0, transformOrigin: "center" }, { opacity: 1, scale: 1, duration: 0.2, stagger: 0.08, ease: "back.out(2)" }, start + 0.1);
    tl.fromTo(el.querySelector(".vp-dot-to-chart__arc"), { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.56, ease: "power2.out" }, start + 0.38);
    tl.fromTo(el.querySelectorAll(".vp-dot-to-chart__stem"), { scaleY: 0, transformOrigin: "bottom" }, { scaleY: 1, duration: 0.56, stagger: 0.06, ease: "power3.out" }, start + 0.78);
    tl.fromTo(el.querySelector(".vp-dot-to-chart__label"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }, start + 0.95);
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateVisualAsset(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 2.8);
    var media = el.querySelector(".vp-visual-asset__media");
    var copy = el.querySelector(".vp-visual-asset__copy");
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 28, scale: 0.96, filter: "blur(8px)" }, { opacity: numberOr(layer.opacity, 1), y: 0, scale: 1, filter: "blur(0px)", duration: 0.34, ease: "power3.out" }, start);
    if (media) {
      tl.fromTo(media, { scale: numberOr(layer.mediaEnterScale, 1.04) }, { scale: 1, duration: Math.max(0.8, end - start - 0.3), ease: "sine.out" }, start);
    }
    if (copy) {
      tl.fromTo(copy, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }, start + 0.18);
    }
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateUrlCard(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 2.6);
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 34, scale: 0.94, filter: "blur(8px)" }, { opacity: numberOr(layer.opacity, 1), y: 0, scale: 1, filter: "blur(0px)", duration: 0.34, ease: "power3.out" }, start);
    tl.fromTo(el.querySelectorAll(".vp-url-card__top, .vp-url-card__screenshot, .vp-url-card__body"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.28, stagger: 0.08, ease: "power2.out" }, start + 0.12);
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateHtmlCapture(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 3.0);
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 24, scale: 0.95, filter: "blur(8px)" }, { opacity: numberOr(layer.opacity, 1), y: 0, scale: 1, filter: "blur(0px)", duration: 0.36, ease: "power3.out" }, start);
    tl.fromTo(el.querySelector(".vp-html-capture__media"), { scale: numberOr(layer.mediaEnterScale, 1.03) }, { scale: 1, duration: Math.max(0.9, end - start - 0.4), ease: "sine.out" }, start + 0.05);
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateExplainerSequence(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 3.0);
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 22, filter: "blur(6px)" }, { opacity: numberOr(layer.opacity, 1), y: 0, filter: "blur(0px)", duration: 0.28, ease: "power2.out" }, start);
    tl.fromTo(el.querySelectorAll(".vp-explainer-sequence__title, .vp-explainer-sequence__detail"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.26, stagger: 0.06, ease: "power2.out" }, start + 0.08);
    tl.fromTo(el.querySelectorAll(".vp-explainer-sequence__item"), { opacity: 0, x: -24, scale: 0.96 }, { opacity: 1, x: 0, scale: 1, duration: 0.28, stagger: numberOr(layer.stagger, 0.16), ease: "power3.out" }, start + 0.24);
    hideLayerAtEnd(tl, el, start, end);
  }

  function animateComparisonPanel(tl, layer, el) {
    var start = numberOr(layer.start, 0);
    var end = numberOr(layer.end, start + 3.0);
    tl.set(el, { visibility: "visible" }, start);
    tl.fromTo(el, { opacity: 0, y: 26, filter: "blur(8px)" }, { opacity: numberOr(layer.opacity, 1), y: 0, filter: "blur(0px)", duration: 0.32, ease: "power3.out" }, start);
    tl.fromTo(el.querySelectorAll(".vp-comparison-panel__item"), { opacity: 0, y: 22, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.34, stagger: 0.14, ease: "power3.out" }, start + 0.14);
    if (el.querySelector(".vp-comparison-panel__label")) {
      tl.fromTo(el.querySelector(".vp-comparison-panel__label"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" }, start + 0.56);
    }
    hideLayerAtEnd(tl, el, start, end);
  }

  window.VibeperformSnippetLayers = {
    mount: function (options) {
      var config = options.config || {};
      var stage = document.getElementById(options.stageId || "snippet-layer-stage");
      var layers = Array.isArray(config.layers) ? config.layers : [];

      layers.forEach(function (layer) {
        if (layer.enabled === false) {
          return;
        }

        var renderer = renderers[layer.type];
        if (!renderer) {
          console.warn("[snippet-layer] unknown layer type: " + layer.type);
          return;
        }

        var el = renderer(stage, layer);
        if (layer.type === "background-shine") {
          animateShine(options.timeline, layer, el, options.duration);
        } else if (layer.type === "premium-gradient-background" || layer.type === "premium-gradient-card") {
          animatePremiumGradient(options.timeline, layer, el, options.duration);
        } else if (layer.type === "progress-ribbon") {
          animateProgress(options.timeline, layer, el, options.duration);
        } else if (layer.type === "system-frame") {
          animateSystemFrame(options.timeline, layer, el);
        } else if (layer.type === "definition-card") {
          animateDefinitionCard(options.timeline, layer, el);
        } else if (layer.type === "callout-map") {
          animateCalloutMap(options.timeline, layer, el);
        } else if (layer.type === "dot-to-chart") {
          animateDotToChart(options.timeline, layer, el);
        } else if (layer.type === "visual-asset") {
          animateVisualAsset(options.timeline, layer, el);
        } else if (layer.type === "url-card") {
          animateUrlCard(options.timeline, layer, el);
        } else if (layer.type === "html-capture") {
          animateHtmlCapture(options.timeline, layer, el);
        } else if (layer.type === "explainer-sequence") {
          animateExplainerSequence(options.timeline, layer, el);
        } else if (layer.type === "comparison-panel") {
          animateComparisonPanel(options.timeline, layer, el);
        } else {
          animateStandardLayer(options.timeline, layer, el);
        }
      });
    },
  };
})();
