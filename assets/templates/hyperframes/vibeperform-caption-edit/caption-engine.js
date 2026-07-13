(function () {
  function numberOr(value, fallback) {
    var numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : fallback;
  }

  function normalizeGroups(groups) {
    if (!Array.isArray(groups)) {
      return [];
    }

    return groups
      .map(function (group) {
        var words = Array.isArray(group.words) ? group.words : [];
        var start = numberOr(group.start, words.length ? numberOr(words[0].start, 0) : 0);
        var end = numberOr(group.end, words.length ? numberOr(words[words.length - 1].end, start + 0.4) : start + 0.4);
        return {
          start: Math.max(0, start),
          end: Math.max(start + 0.08, end),
          words: words.map(function (word) {
            return {
              text: String(word.text || ""),
              start: numberOr(word.start, start),
              end: numberOr(word.end, end),
              emphasis: Boolean(word.emphasis),
              pill: Boolean(word.pill),
            };
          }),
        };
      })
      .filter(function (group) {
        return group.words.length > 0;
      });
  }

  function getCaptionStyle(config) {
    var caption = config.caption || {};
    return {
      fontFamily: caption.fontFamily || "sans-serif",
      fontWeight: numberOr(caption.fontWeight, 850),
      baseFontSize: numberOr(caption.baseFontSize, 78),
      minFontSize: numberOr(caption.minFontSize, 48),
      maxWidth: numberOr(caption.maxWidth, 930),
      top: numberOr(caption.top, 1038),
      height: numberOr(caption.height, 388),
      sidePadding: numberOr(caption.sidePadding, 62),
      panel: caption.panel === true,
      colors: {
        fill: caption.fill || "#ffffff",
        accent: caption.accent || "#a855f7",
        pill: caption.pill || caption.accent || "#a855f7",
      },
    };
  }

  function applyStageStyle(stage, style) {
    stage.classList.toggle("caption-stage--panel", style.panel);
    stage.style.top = style.top + "px";
    stage.style.height = style.height + "px";
    stage.style.paddingLeft = style.sidePadding + "px";
    stage.style.paddingRight = style.sidePadding + "px";
    stage.style.setProperty("--vp-caption-font", style.fontFamily);
    stage.style.setProperty("--vp-caption-fill", style.colors.fill);
    stage.style.setProperty("--vp-caption-accent", style.colors.accent);
    stage.style.setProperty("--vp-caption-pill", style.colors.pill);
    stage.style.setProperty("--vp-caption-size", style.baseFontSize + "px");
    stage.style.setProperty("--vp-caption-weight", String(style.fontWeight));
  }

  function fitGroupText(groupEl, group, style) {
    var text = group.words
      .map(function (word) {
        return word.text;
      })
      .join(" ");

    if (window.__hyperframes && window.__hyperframes.fitTextFontSize) {
      var fit = window.__hyperframes.fitTextFontSize(text, {
        maxWidth: style.maxWidth,
        baseFontSize: style.baseFontSize,
        minFontSize: style.minFontSize,
        fontFamily: style.fontFamily,
        fontWeight: style.fontWeight,
        step: 2,
      });
      groupEl.style.fontSize = fit.fontSize + "px";
      return;
    }

    var estimated = Math.max(style.minFontSize, Math.min(style.baseFontSize, Math.floor((style.maxWidth / Math.max(text.length, 1)) * 1.55)));
    groupEl.style.fontSize = estimated + "px";
  }

  function buildCaptionDom(stage, groups, style) {
    groups.forEach(function (group, groupIndex) {
      var groupEl = document.createElement("div");
      groupEl.className = "caption-group";
      groupEl.id = "caption-group-" + groupIndex;

      group.words.forEach(function (word, wordIndex) {
        var span = document.createElement("span");
        span.className = "caption-word" + (word.emphasis ? " emphasis" : "") + (word.pill ? " pill" : "");
        span.id = "caption-word-" + groupIndex + "-" + wordIndex;
        span.textContent = word.text;
        groupEl.appendChild(span);
        if (wordIndex < group.words.length - 1) {
          groupEl.appendChild(document.createTextNode(" "));
        }
      });

      stage.appendChild(groupEl);
      groupEl.style.fontFamily = style.fontFamily;
      fitGroupText(groupEl, group, style);
    });
  }

  function addCaptionTimeline(tl, groups, style) {
    var enterEases = ["back.out(1.45)", "expo.out", "power3.out", "circ.out"];

    groups.forEach(function (group, groupIndex) {
      var groupEl = document.getElementById("caption-group-" + groupIndex);
      var enterAt = Math.max(0, group.start - 0.08);
      var enterDuration = Math.min(0.2, Math.max(0.1, (group.end - group.start) * 0.18));
      var exitAt = Math.max(group.start + 0.08, group.end - 0.11);

      tl.set(groupEl, { visibility: "visible", opacity: 1 }, enterAt);
      tl.fromTo(
        groupEl,
        { opacity: 0, y: 48, scale: 0.86, filter: "blur(3px)" },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: enterDuration,
          ease: enterEases[groupIndex % enterEases.length],
        },
        enterAt,
      );

      group.words.forEach(function (word, wordIndex) {
        var wordEl = document.getElementById("caption-word-" + groupIndex + "-" + wordIndex);
        var activeColor = word.pill ? style.colors.fill : style.colors.accent;
        var restingColor = word.emphasis ? style.colors.accent : style.colors.fill;
        var dur = Math.max(0.1, Math.min(0.22, word.end - word.start));

        tl.fromTo(
          wordEl,
          { scale: 0.98, filter: "brightness(1)" },
          {
            scale: word.emphasis || word.pill ? 1.13 : 1.06,
            color: activeColor,
            filter: "brightness(1.18)",
            duration: dur,
            ease: word.emphasis || word.pill ? "back.out(1.8)" : "power2.out",
          },
          Math.max(group.start, word.start),
        );
        tl.to(
          wordEl,
          {
            scale: 1,
            color: restingColor,
            filter: "brightness(1)",
            duration: 0.12,
            ease: "power2.inOut",
          },
          Math.min(word.end, group.end - 0.06),
        );
      });

      tl.to(groupEl, { opacity: 0, y: -18, scale: 0.95, duration: 0.1, ease: "power2.in" }, exitAt);
      tl.set(groupEl, { opacity: 0, visibility: "hidden" }, group.end);
    });
  }

  function selfLintGroups(tl, groups) {
    groups.forEach(function (group, groupIndex) {
      var el = document.getElementById("caption-group-" + groupIndex);
      tl.seek(group.end + 0.01);
      var computed = window.getComputedStyle(el);
      if (computed.opacity !== "0" && computed.visibility !== "hidden") {
        console.warn("[caption-lint] group " + groupIndex + " still visible after end");
      }
    });
    tl.seek(0);
  }

  window.VibeperformCaptionEngine = {
    mount: function (options) {
      var config = options.config || {};
      var stage = document.getElementById(options.stageId || "caption-stage");
      var groups = normalizeGroups(options.groups);
      var style = getCaptionStyle(config);

      applyStageStyle(stage, style);
      buildCaptionDom(stage, groups, style);
      addCaptionTimeline(options.timeline, groups, style);
      selfLintGroups(options.timeline, groups);
    },
  };
})();
