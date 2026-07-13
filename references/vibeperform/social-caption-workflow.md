# Allgemeine Anleitung: Social Media Captions Mit HyperFrames

Diese Anleitung beschreibt einen wiederverwendbaren Workflow, um aus einem gesprochenen Video ein 1080x1920 Social-Media-Video mit synchronen Captions zu produzieren.

## Ziel

- Ausgangsmaterial: ein gesprochenes Video.
- Ausgabe: 1080x1920 MP4 fuer Reels, Shorts und TikTok.
- Caption-Stil: fette weisse Schrift, dunkle Kontur, harter Schatten, Purple-Hervorhebung im Vibeperform-Stil fuer Schluesselwoerter.
- Timing: Wort- oder Phrasengruppen erscheinen synchron zur gesprochenen Geschwindigkeit.
- Technische Basis: HyperFrames HTML-Komposition mit getrenntem stummem Video und separater Audiospur.

## Projektstruktur

Empfohlene Struktur pro Video:

```text
project/
  input.mp4
  source_hf.mp4
  audio.wav
  transcript/
    input.json
  words_raw.json
  caption-overrides.json
  thumbnail.png
  index.html
  renders/
    output_captions.mp4
    output_captions_with_thumbnail_frame.mp4
    checks/
```

## Schritt 1: Video Analysieren

Pruefe zuerst Dauer, Aufloesung, Rotation und Audio-Streams:

```bash
ffprobe -v error \
  -show_entries format=duration \
  -show_streams \
  -of json input.mp4
```

Wichtig:

- `duration`: wird spaeter fuer `data-duration` gebraucht.
- `width` und `height`: zeigen, ob das Video physisch quer oder hochkant gespeichert ist.
- `rotation`: Smartphone-Videos enthalten oft Rotationsmetadaten.
- Audio-Stream: fuer Transkription und finalen Ton notwendig.

## Schritt 2: Video Auf 1080x1920 Normalisieren

Ziel ist eine echte 1080x1920-Datei ohne verlaesslichkeitskritische Rotationsmetadaten.

```bash
ffmpeg -y \
  -i input.mp4 \
  -map_metadata -1 \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1" \
  -c:v libx264 \
  -preset veryfast \
  -crf 18 \
  -metadata:s:v:0 rotate=0 \
  -c:a aac \
  -b:a 192k \
  source_upright.mp4
```

Pruefe danach mit einem Frame, ob das Video aufrecht ist:

```bash
ffmpeg -y -ss 2 \
  -i source_upright.mp4 \
  -frames:v 1 \
  checks/source_2s.png
```

Wenn das Bild falsch gedreht ist, nicht blind `transpose` verwenden. Erst pruefen, ob ffmpeg die Rotation bereits automatisch angewendet hat.

## Schritt 3: HyperFrames-Quelle Erzeugen

HyperFrames rendert framegenau. Deshalb sollte das Quellvideo kurze Keyframe-Abstaende haben.

```bash
ffmpeg -y \
  -i source_upright.mp4 \
  -c:v libx264 \
  -r 30 \
  -g 30 \
  -keyint_min 30 \
  -sc_threshold 0 \
  -preset veryfast \
  -crf 18 \
  -movflags +faststart \
  -c:a copy \
  source_hf.mp4
```

Warum:

- `-r 30`: Ziel-Framerate fuer Social-Video.
- `-g 30`: ein Keyframe pro Sekunde.
- `-sc_threshold 0`: stabile Keyframe-Struktur.
- `+faststart`: besseres MP4-Handling.

## Schritt 4: Audio Extrahieren

```bash
ffmpeg -y \
  -i source_hf.mp4 \
  -vn \
  -ac 1 \
  -ar 16000 \
  audio.wav
```

Mono 16 kHz ist fuer Whisper schnell und ausreichend.

## Schritt 5: Transkribieren

Fuer deutsche Sprache:

```bash
whisper audio.wav \
  --model small \
  --language de \
  --task transcribe \
  --output_format json \
  --word_timestamps True \
  --output_dir transcript \
  --fp16 False
```

Wichtig:

- Keine `.en`-Modelle fuer deutsche oder unbekannte Sprache verwenden.
- `.en`-Modelle koennen nicht-englische Sprache ins Englische uebersetzen.
- Fuer unbekannte Sprache besser `--model small` ohne `.en` und ohne `--language` nutzen.

## Schritt 6: Wortliste Extrahieren

```bash
jq '[.segments[].words[]? | {text: (.word|gsub("^ +";"")), start, end}]' \
  transcript/input.json \
  > words_raw.json
```

Passe den Dateinamen `transcript/input.json` an den tatsaechlichen Whisper-Output an.

## Schritt 7: Transkript Pruefen Und Korrigieren

Lies das Transkript vollstaendig.

Pruefe:

- falsch erkannte Woerter
- fehlende Satzteile
- unplausible Wortzeiten
- sehr lange Wortspannen
- Halluzinationen
- Musik- oder Sonderzeichen

Korrigierte Woerter werden in `caption-groups.json` gesetzt. Das HTML bleibt unveraendert.

## Schritt 8: Caption-Gruppen Erstellen

Captions sollten nicht wie klassische Untertitel aussehen. Fuer Social Media funktionieren kurze Gruppen besser.

Regeln:

- 2 bis 4 Woerter pro Gruppe als Standard.
- Nie mehr als 4 Woerter pro Caption-Zeile.
- An Pausen, Satzgrenzen und Betonungen trennen.
- Jede Gruppe hat `start` und `end`.
- Jedes Wort hat eigene `start`- und `end`-Zeit.
- Schluesselwoerter bekommen `emphasis: true`.
- Sehr zentrale Begriffe koennen optional `pill: true` bekommen.

Datei speichern als `caption-groups.json`. Beispiel:

```json
[
  {
    "start": 1.2,
    "end": 2.4,
    "words": [
      { "text": "Das", "start": 1.2, "end": 1.42 },
      { "text": "ist", "start": 1.42, "end": 1.7 },
      { "text": "wichtig", "start": 1.7, "end": 2.4, "emphasis": true }
    ]
  },
  {
    "start": 2.5,
    "end": 3.6,
    "words": [
      { "text": "Der", "start": 2.5, "end": 2.7 },
      { "text": "Text", "start": 2.7, "end": 3.05, "pill": true },
      { "text": "erscheint", "start": 3.05, "end": 3.6 }
    ]
  }
]
```

## Schritt 9: Reusable Template Kopieren

Nutze fuer Vibeperform-Reels das feste Template:

```bash
MAREIKE_MARKETING_SKILL_DIR="${MAREIKE_MARKETING_SKILL_DIR:-${CONTENT_GENERATOR_SKILL_DIR:-/path/to/mareike-marketing-content-generator}}"
TEMPLATE_DIR="$MAREIKE_MARKETING_SKILL_DIR/assets/templates/hyperframes/vibeperform-caption-edit"

cp "$TEMPLATE_DIR/index.html" .
cp "$TEMPLATE_DIR/styles.css" .
cp "$TEMPLATE_DIR/caption-engine.js" .
cp "$TEMPLATE_DIR/snippet-layers.js" .
cp "$TEMPLATE_DIR/build-data.mjs" .
cp "$TEMPLATE_DIR/caption-overrides.json" .
```

Wichtig:

- `index.html`, `styles.css`, `caption-engine.js` und `snippet-layers.js` bleiben stabil.
- Nicht fuer jedes Video neues HTML generieren.
- Pro Job nur `caption-groups.json`, `edit-config.json` und `data.generated.js` erzeugen oder aendern.

## Schritt 10: Edit-Konfiguration Erstellen

Datei speichern als `edit-config.json`. Sie enthaelt Dauer, Medienpfade, Caption-Position und optionale Snippet-Layer.

```json
{
  "duration": 12.133,
  "videoSrc": "source_hf.mp4",
  "audioSrc": "source_hf.mp4",
  "videoFit": "cover",
  "stylePreset": "vibeperform-purple",
  "caption": {
    "panel": false,
    "baseFontSize": 78,
    "minFontSize": 48,
    "maxWidth": 930,
    "top": 1038,
    "height": 388,
    "sidePadding": 62,
    "accent": "#A855F7",
    "fill": "#FFFFFF"
  },
  "layers": [
    {
      "type": "background-shine",
      "id": "shine-main",
      "start": 0,
      "end": 12.133
    },
    {
      "type": "hook-title",
      "id": "hook",
      "start": 0.1,
      "end": 1.8,
      "text": "KI Beratung, die umgesetzt wird",
      "accent": "umgesetzt"
    }
  ]
}
```

Verfuegbare Snippet-Layer:

- `background-shine`
- `progress-ribbon`
- `hook-title`
- `process-steps`
- `proof-metric`
- `screen-callout`
- `security-badge`
- `cta-lower-third`
- `mini-note`
- `system-frame` - neon circle/diamond concept frame for a system, method, or offer
- `definition-card` - gradient card for one term plus a short definition
- `dot-to-chart` - sequential dots transforming into a minimal focus/progress chart
- `callout-map` - white-canvas pill labels connected by animated curved lines
- `visual-asset` - local PNG/JPG/WebP/SVG proof image, screenshot, or diagram with optional label
- `url-card` - local page screenshot plus URL/title/source label
- `html-capture` - render-safe snapshot of trusted local HTML, normally as a pre-rendered PNG
- `explainer-sequence` - animated step list for explaining a process or framework
- `comparison-panel` - before/after or claim/evidence split

Layer beim Iterieren mit `"enabled": false` deaktivieren, statt die Struktur komplett zu loeschen.

`caption.panel` bleibt standardmaessig `false`. Bei `process-steps` bestimmen die tatsaechlich sichtbaren 2-4 Schritte die Spaltenzahl; sie stehen gleich breit in einer Zeile. Fuer Originalvideo-Einblendungen gelten die semantischen Auswahl- und PiP-Regeln in `../visual-composition-rules.md`.

Wenn Kontext-Assets wie URLs, HTML, Screenshots, Diagramme oder Bilder vorhanden sind, zuerst eine Asset-Map erstellen. Jede visuelle Einblendung braucht Quelle, lokalen Render-Pfad, Rolle, Audio-Zeitfenster, Layer-Typ und Safe-Zone-Notiz. Remote-Seiten und HTML vor dem finalen Render als lokale Assets erfassen; HyperFrames soll nicht von Live-Netzwerkzugriff abhaengen.

## Schritt 11: Data Wrapper Erzeugen

HyperFrames braucht die Timeline synchron. Deshalb keine `fetch()`-Ladung fuer Caption-Daten verwenden.

```bash
node build-data.mjs \
  --captions caption-groups.json \
  --config edit-config.json \
  --output data.generated.js
```

Das erzeugt:

```js
window.VP_CAPTION_GROUPS = [...];
window.VP_EDIT_CONFIG = {...};
```

`data.generated.js` wird vom festen `index.html` geladen. Der Build-Schritt aktualisiert ausserdem nur die statischen `data-duration`- und `src`-Attribute in der kopierten `index.html`, weil HyperFrames diese Werte vor Runtime-JavaScript kompiliert. Das ist eine deterministische Template-Synchronisierung, kein neu generiertes HTML.

## Schritt 12: Template-Regeln

- Video bleibt stumm im `<video>`-Element.
- Audio kommt aus einem separaten `<audio>`-Element.
- `data-track-index` fuer Video und Audio bleibt getrennt.
- Captions werden aus `caption-groups.json` gebaut.
- Lange Gruppen werden dynamisch verkleinert.
- Jede Caption-Gruppe wird bei `group.end` hart unsichtbar gesetzt.
- Vibeperform-Default ist ein Purple-Stil mit `#A855F7`; `legacy-green` bleibt als optionaler Preset fuer alte Tests verfuegbar.

## Schritt 13: Textgroesse Und Caption-Kill Pruefen

Das Template erledigt:

- DOM-Aufbau aus `window.VP_CAPTION_GROUPS`.
- `window.__hyperframes.fitTextFontSize()` fuer lange Gruppen.
- GSAP-Wortanimationen.
- Self-Lint nach `group.end`.
- Registrierung unter `window.__timelines["vibeperform-caption-edit"]`.

## Schritt 14: Leere Override-Datei Anlegen

Falls die Umgebung `caption-overrides.json` erwartet:

```json
{}
```

Datei speichern als:

```text
caption-overrides.json
```

## Schritt 15: Validieren

```bash
npx hyperframes lint .
npx hyperframes validate . --timeout 5000
npx hyperframes inspect . --samples 8
```

Ziel:

- 0 Lint-Fehler.
- 0 Lint-Warnungen.
- Keine Console-Fehler.
- Keine Layout-Probleme.

## Schritt 16: Rendern

```bash
npx hyperframes render . \
  --output ../renders/output_captions.mp4 \
  --quality high \
  --fps 30 \
  > ../checks/render.log 2>&1

tail -n 40 ../checks/render.log
```

Nur die finale Zusammenfassung oder die letzten 20-40 Zeilen aus `render.log` lesen, ausser ein Fehler braucht gezielte Log-Analyse.

## Schritt 17: Ergebnis Pruefen

Pruefframes exportieren:

```bash
ffmpeg -y -ss 2.2 \
  -i ../renders/output_captions.mp4 \
  -frames:v 1 \
  ../checks/final_2_2s.png

ffmpeg -y -ss 10.0 \
  -i ../renders/output_captions.mp4 \
  -frames:v 1 \
  ../checks/final_10_0s.png
```

Pruefen:

- Video ist aufrecht.
- Keine schwarzen Raender.
- Captions sind lesbar.
- Purple-Hervorhebungen im Vibeperform-Stil sind klar sichtbar.
- Text verdeckt nicht dauerhaft Mund oder Augen.
- Gruppen wechseln im Sprachrhythmus.
- Ton ist vorhanden und synchron.

## Schritt 18: Thumbnail Erzeugen

Nach dem Caption-Render wird ein Thumbnail aus dem fertigen oder normalisierten Video erzeugt. Verwende dafuer den gebuendelten Skill `mareike-marketing-video-thumbnail` beziehungsweise das Skript:

```bash
CONTENT_GENERATOR_SKILL_DIR="${CONTENT_GENERATOR_SKILL_DIR:-/path/to/mareike-marketing-content-generator}"

python3 "$CONTENT_GENERATOR_SKILL_DIR/skills/mareike-marketing-video-thumbnail/scripts/create_thumbnail.py" source_hf.mp4 \
  --text "Text automatisch einblenden" \
  --accent-words "automatisch" \
  --time 2.2 \
  --output thumbnail.png
```

Empfehlungen:

- Das Thumbnail bleibt 1080x1920.
- Der Text ist kurz: 2 bis 6 Woerter.
- Nur 1 bis 2 Woerter farblich hervorheben.
- Der Frame sollte Gesicht, Produkt oder Hauptaktion klar zeigen.
- Das Thumbnail sollte als einzelne PNG-Datei erhalten bleiben, auch wenn es spaeter ins MP4 integriert wird.

Pruefe die Abmessungen:

```bash
python3 - <<'PY'
from PIL import Image
im = Image.open("thumbnail.png")
print(im.size)
PY
```

Erwartung:

```text
(1080, 1920)
```

## Schritt 19: Thumbnail In Das Caption-Video Einfuegen

Fuer Social-Plattformen ist die robusteste Variante, den ersten Videoframe durch das Thumbnail zu ersetzen. Dadurch sehen Plattformen, die den ersten Frame als Preview verwenden, das gestaltete Cover, ohne dass das Video durch einen sichtbaren Vorspann verlaengert wird.

Standard: genau 1 Frame Thumbnail am Anfang. Bei 30 fps ist dieser Frame nur 1/30 Sekunde sichtbar und beim Abspielen praktisch nicht wahrnehmbar.

Das Thumbnail wird als Frame 0 eingesetzt. Der urspruengliche erste Videoframe wird entfernt, damit die Frameanzahl und Videodauer nicht wachsen. Die Audiospur wird unveraendert aus dem Caption-Video uebernommen.

```bash
ffmpeg -y \
  -i thumbnail.png \
  -i ../renders/output_captions.mp4 \
  -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p,trim=end_frame=1,setpts=PTS-STARTPTS[thumb];[1:v]trim=start_frame=1,setpts=PTS-STARTPTS[main];[thumb][main]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -map 1:a:0 \
  -c:v libx264 -r 30 -g 30 -keyint_min 30 -sc_threshold 0 -pix_fmt yuv420p -preset veryfast -crf 18 \
  -c:a copy \
  -movflags +faststart \
  ../renders/output_captions_with_thumbnail_frame.mp4
```

Wichtig:

- Die finale Videospur bleibt gleich lang, weil ein Frame ersetzt statt vorangestellt wird.
- Die Audiospur wird nicht verschoben und nicht neu kodiert.
- Der Thumbnail-Frame ist nur Frame 0 und beim normalen Playback kaum sichtbar.
- Diese Methode setzt ein 30-fps-Ziel voraus. Bei anderen Framerates `fps=30` und `-r 30` entsprechend anpassen.

### Optional: Thumbnail Als MP4-Cover-Art Anhaengen

Manche Player lesen ein eingebettetes Cover-Bild. Viele Social-Plattformen ignorieren es aber. Deshalb ist dies nur ein Zusatz, kein Ersatz fuer den ersten Thumbnail-Frame.

```bash
ffmpeg -y \
  -i ../renders/output_captions_with_thumbnail_frame.mp4 \
  -i thumbnail.png \
  -map 0 -map 1 \
  -c copy -c:v:1 png \
  -disposition:v:1 attached_pic \
  -movflags +faststart \
  ../renders/output_captions_with_thumbnail_frame_cover.mp4
```

Pruefen, ob der Cover-Stream vorhanden ist:

```bash
ffprobe -v error \
  -select_streams v \
  -show_entries stream=index,codec_name,width,height:stream_disposition=attached_pic,default \
  -of json \
  ../renders/output_captions_with_thumbnail_frame_cover.mp4
```

Erwartung:

- Hauptvideo: `attached_pic: 0`
- Coverstream: `attached_pic: 1`

## Schritt 20: Finale Thumbnail-Integration Pruefen

Pruefe zuerst, dass die Frameanzahl nicht gewachsen ist:

```bash
ffprobe -v error \
  -select_streams v:0 \
  -show_entries stream=avg_frame_rate,nb_frames,duration,width,height \
  -of json \
  ../renders/output_captions_with_thumbnail_frame.mp4
```

Dann Frame 0 und Frame 1 exportieren:

```bash
ffmpeg -y \
  -i ../renders/output_captions_with_thumbnail_frame.mp4 \
  -vf "select=eq(n\,0)" \
  -frames:v 1 \
  ../checks/with-thumbnail-frame0.png

ffmpeg -y \
  -i ../renders/output_captions_with_thumbnail_frame.mp4 \
  -vf "select=eq(n\,1)" \
  -frames:v 1 \
  ../checks/with-thumbnail-frame1.png
```

Pruefen:

- Frame 0 ist das Thumbnail.
- Frame 1 ist bereits das eigentliche Caption-Video.
- Die Frameanzahl entspricht dem Caption-Video vor der Thumbnail-Integration.
- Der Ton ist nicht verschoben.
- Das finale MP4 bleibt 1080x1920.
- Falls Cover-Art angehaengt wurde, zeigt `ffprobe` einen `attached_pic`-Stream.

## Wichtige Fehlerquellen

### Rotation

Nicht automatisch `transpose` anwenden. Smartphone-Videos koennen bereits durch ffmpeg automatisch rotiert werden. Immer mit Testframes pruefen.

### Sparse Keyframes

Wenn HyperFrames vor sparse Keyframes warnt, das Quellvideo mit `-g 30` neu kodieren.

### Falsches Whisper-Modell

Keine `.en`-Modelle fuer Deutsch verwenden.

### Ungeprueftes Transkript

Whisper-Fehler werden sonst direkt im finalen Video sichtbar. Immer manuell lesen.

### Zu Lange Caption-Gruppen

Wenn Gruppen zu lang sind, wird der Text zu klein oder verdeckt zu viel Bild. Lieber kuerzer gruppieren.

### Fehlendes `data-start`

Root, Video und Audio brauchen `data-start="0"`.

### Video Mit Ton Statt Separatem Audio

Das Videoelement bleibt `muted`. Audio kommt aus einem eigenen `<audio>`-Element.

### Fehlender Hard Kill

Jede Caption-Gruppe braucht am Ende:

```js
tl.set(groupEl, { opacity: 0, visibility: "hidden" }, group.end);
```

### Zu Tiefe Captions

Plattform-UIs verdecken unten oft Text. Caption-Zone eher im unteren Mittelfeld platzieren, nicht direkt am unteren Rand.

### Thumbnail Nur Als Cover-Metadatum Einbetten

Viele Social-Plattformen ignorieren MP4-`attached_pic`. Wenn das Thumbnail wirklich als Preview sichtbar sein soll, setze es als ersten Videoframe ein.

### Thumbnail Als Sichtbares Intro Voranstellen

Keinen sichtbaren Thumbnail-Introclip voranstellen, wenn das Video nicht verlaengert werden soll. Ersetze stattdessen den ersten Videoframe.

### Audiospur Verschieben

Wenn ein Thumbnail-Segment vorangestellt wird, verschiebt sich der eigentliche Ton. Fuer die Single-Frame-Methode die Audiospur aus dem Caption-Video direkt kopieren: `-map 1:a:0 -c:a copy`.

## Schnell-Checkliste

1. Video mit `ffprobe` pruefen.
2. Auf 1080x1920 normalisieren.
3. HyperFrames-Quelle mit Keyframes alle 30 Frames erzeugen.
4. Audio als 16kHz Mono-WAV extrahieren.
5. Mit passendem Whisper-Modell transkribieren.
6. Wortliste extrahieren.
7. Transkript manuell korrigieren.
8. Caption-Gruppen als `caption-groups.json` bauen.
9. Reusable Template in den Job-Ordner kopieren.
10. `edit-config.json` mit Dauer, Medienpfaden und Snippet-Layern erstellen.
11. `data.generated.js` mit `node build-data.mjs` erzeugen.
12. `caption-overrides.json` anlegen, falls noetig.
13. `lint`, `validate`, `inspect` ausfuehren.
14. Rendern und Logs nach `../checks/render.log` umleiten.
15. Nur finale Zusammenfassung oder `tail -n 40 ../checks/render.log` lesen.
16. Pruefframes ansehen.
17. Thumbnail mit `mareike-marketing-video-thumbnail` erzeugen.
18. Thumbnail als genau einen ersten Videoframe einsetzen.
19. Den ersten Original-Videoframe entfernen, damit die Dauer nicht waechst.
20. Optional Thumbnail als `attached_pic` Cover-Art anhaengen.
21. Frame 0 und Frame 1 exportieren und pruefen.
22. Finales MP4 mit Thumbnail ausliefern.
