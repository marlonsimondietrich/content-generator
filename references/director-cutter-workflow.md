# Director And Cutter Workflow

This workflow turns `mareike-marketing-content-generator` from a single production checklist into a director-led production loop. Use it whenever the job includes more than a trivial one-shot caption render, and always use it when the user provides multiple materials, video sections, brand context, URLs, screenshots, scripts, or requested visual inserts.

## Roles

### Director

The director owns the project.

Before starting initial work, the director must ingest these essential notes and use them when writing the director playbook, especially the concept, hook, audience framing, transformation, and first-step CTA.

**Essenziell**

- Die profitabelste Meta-Fähigkeit ist nicht AI, Coding oder Marketing, sondern das Verstehen menschlicher Natur.
- Wer versteht, was Menschen bewegt, kann besser schreiben, verkaufen, führen, Produkte bauen und Chancen schaffen.
- Der Mensch reagiert nicht primär auf Logik, sondern auf Probleme, Identität, Status, Zugehörigkeit, Zukunftsbilder und klare nächste Schritte.
- AI löst Utility. Menschen suchen Bedeutung, Story, Orientierung und Transformation.

**Die 3 Grundspannungen**

- **Survival Tension:** Menschen achten auf Bedrohungen, Risiken, Verluste, Probleme und verpasste Chancen.
- **Identity Tension:** Menschen wollen zu einer Gruppe gehören, Status haben und ihr Selbstbild schützen.
- **Progress Tension:** Menschen wollen Klarheit, Richtung, Sinn, Fortschritt und eine bessere Version ihrer Zukunft.

**Die 5 Hebel**

- **1. Bedrohung benennen:** Erst das Problem sichtbar machen, dann die Lösung anbieten.
- **2. Identität spiegeln:** Menschen mit „Wenn du …“ oder „Für Menschen, die …“ direkt in ihrem Selbstbild ansprechen.
- **3. Menschen ausschließen:** Klar sagen, für wen etwas nicht ist. Das schafft stärkere Zugehörigkeit bei den Richtigen.
- **4. Transformation zeigen:** Nicht nur Features erklären, sondern den besseren zukünftigen Zustand greifbar machen.
- **5. Ersten Schritt geben:** Veränderung beginnt leichter, wenn der nächste Schritt klein, klar und sofort machbar ist.

**Wichtige Merksätze**

- Aufmerksamkeit entsteht durch Spannung.
- Wunsch entsteht durch ein konkretes Zukunftsbild.
- Handlung entsteht durch einen einfachen ersten Schritt.
- Theorie über Menschen reicht nicht. Man muss schreiben, sprechen, verkaufen, testen und Feedback aus der Realität bekommen.
- Persuasion ist ethisch, wenn sie auf echtem Nutzen, Werttausch und gegenseitigem Vorteil basiert.

**Praktische Formel**

- Problem benennen.
- Zielgruppe/Identität spiegeln.
- Falsche Zielgruppe ausschließen.
- Transformation greifbar machen.
- Einen klaren ersten Schritt geben.

**Auf KI-Beratung Übertragen**

- Nicht starten mit: „Wir bauen AI-Agenten.“
- Besser starten mit: „Sie verlieren jede Woche Stunden durch Anfragen, Rückfragen, Angebotsentwürfe und Nachfassen.“
- Dann zeigen: „Der Agent sortiert Anfragen vor, erkennt fehlende Infos und erstellt einen Entwurf zur Freigabe.“
- Abschluss: „Erster Schritt: Wir nehmen einen echten Anfrageprozess und bauen daraus eine review-gated Demo.“

Responsibilities:

- Review all provided materials as one body of evidence: source videos, transcripts, brand notes, URLs, screenshots, images, documents, previous outputs, and user instructions.
- Request or create transcripts when the message cannot be understood reliably from the video alone.
- Write the source notes, concept, message hierarchy, script, section structure, visual strategy, and QA bar.
- Decide which supplied material supports each message beat.
- Create the director-owned playbook before the cutter starts production.
- Issue approved section tasks to the cutter.
- Review every section output before it can move into final assembly.
- Own all changes to script, concept, message order, section intent, thumbnail idea, and approval status.

The director may use the cutter's technical findings, but the cutter does not own the message.

### Cutter

The cutter executes approved section briefs.

Responsibilities:

- Use the approved section task as the source of truth.
- Use the bundled HyperFrames template, snippet layers, preview assets, caption rules, and thumbnail tools.
- Build only the section or fusion task assigned by the director.
- Keep implementation changes inside the approved creative direction.
- Report technical constraints, timing problems, missing assets, or better execution options back to the director instead of changing the concept silently.
- Provide section outputs, preview frames, logs, and notes back to the director for review.

The cutter must not change the script, hook, concept, section order, key claim, or visual purpose without a revised director task.

## Job Artifacts

Use these artifacts when the job has a persistent project folder. If the project already uses a compatible naming system, keep the local names but preserve these sections.

### `08_director-playbook.md`

Director-owned. Create this before production work.

Required sections:

- `Source Material Reviewed`: list every video, transcript, image, URL, document, HTML file, screenshot, brand file, and user instruction used.
- `Director Notes`: concise observations from the material, including strong moments, weak moments, proof points, risks, and unusable parts.
- `Message Concept`: one sentence for the core message and one sentence for how the video should transport it.
- `Audience And Tone`: who the video is for, what they should feel or understand, and the tone guardrails.
- `Script`: the approved spoken or on-screen script. This is owned by the director.
- `Section Map`: each section id, timing target, script beat, message purpose, source material, planned visuals, and transition intent.
- `Visual Evidence Map`: every insert candidate with source, role, supported beat, local render-safe path plan, and readability notes.
- `Caption Strategy`: caption language, emphasis terms, safe zone, and maximum 4 words per line.
- `Thumbnail Strategy`: source frame or visual idea, title text, accent words, and face/product/proof requirement.
- `German TTS Option`: use only when there is German text to speak and no original audio for it, or when the user explicitly asks for German TTS.
- `Director QA Rules`: job-specific additions to the hard QA rules below.
- `Approval State`: pending, approved for cutter, revision required, or final approved.

### `09_section-tasks.md`

Director-owned tasks for the cutter. Create one task per section before the cutter builds that section.

Each task must include:

- `Task Id`: stable id such as `section-01-hook`.
- `Approval`: `approved-for-cutter` before work starts.
- `Script Beat`: exact script lines or transcript range this section implements.
- `Message Purpose`: why this section exists.
- `Source Inputs`: videos, audio, transcript rows, screenshots, URLs, images, or generated assets allowed for this task.
- `Timing Range`: intended start, end, and max duration.
- `Cutter Goal`: concrete execution outcome, not vague style guidance.
- `Required Visuals`: approved layers, assets, proof inserts, captions, punch-ins, callouts, or transition.
- `Forbidden Changes`: script, claim, order, visual meaning, unapproved extra inserts, and unapproved overlaps.
- `QA Gates`: the section-specific checks the director will review.
- `Expected Cutter Output`: section render path, preview frame paths, updated `edit-config.json` entries, notes, or logs.

### `10_director-review.md`

Director-owned review record. Update it after every section delivery and after final fusion.

Each review entry must include:

- `Reviewed Output`: section render, preview frames, inspect output, or final render path.
- `Compared Against`: director playbook section id and section task id.
- `Decision`: `approved`, `revision-required`, or `rejected`.
- `Message Check`: whether the section transports the intended beat.
- `Script Check`: whether it follows the director-owned script.
- `Visual QA Check`: overlap, caption collision, readability, face/proof preservation, safe-zone, and asset loading checks.
- `Technical QA Check`: HyperFrames lint/validate/inspect status, render status, frame size, audio sync, and relevant logs.
- `Required Revisions`: exact changes for the cutter, or `none`.

Final fusion is allowed only when every section listed in the playbook has a director review decision of `approved`.

## Production Loop

1. Director intake
   - Inspect all provided materials.
   - Transcribe videos when needed.
   - Take notes across the full material set, not only per file.
   - Decide the concept, message, script, section map, and visual strategy.
   - Write `08_director-playbook.md`.

2. Director section assignment
   - Break the script into concrete sections.
   - Write approved cutter tasks in `09_section-tasks.md`.
   - Do not let the cutter start a section without an `approved-for-cutter` task.

3. Cutter execution
   - Build from the approved task only.
   - Use HyperFrames, bundled templates, local assets, captions, and preview assets.
   - Return section output and evidence to the director.

4. Director section review
   - Review the section against the playbook and task.
   - Record the result in `10_director-review.md`.
   - If revision is required, create a revised task or revision note and send it back to the cutter.

5. Cutter revision
   - Apply only the requested changes.
   - Return the revised section for another director review.

6. Final fusion
   - The cutter may fuse sections only after all sections are director-approved.
   - The fusion task includes final transitions, final audio alignment, final captions, `../renders/final.mp4`, `thumbnail.png`, and `../renders/final_with_thumbnail.mp4`.

7. Final director review
   - The director reviews the complete video and thumbnail.
   - The job is complete only after final director approval and technical verification pass.

## Hard Director QA Rules

These rules are mandatory unless the director explicitly approves an exception in the playbook or review artifact.

- No added visual may overlap another added visual.
- No caption may collide with an added visual, face, product, proof detail, CTA, or platform UI safe zone.
- No graphical insert is allowed without a clear message purpose tied to a script beat.
- Every section must map to a script beat in the director playbook.
- Every visual insert must have a source, role, timing range, and local render-safe path.
- Final fusion may use only director-approved sections.
- The cutter must not change script, concept, section order, claims, or key visuals without director approval.
- Remote pages, arbitrary HTML, and external media must be captured or copied locally before final render.
- Captions must use 2 to 4 words per line and never more than 4 words per line.
- Inserted text, page screenshots, URL cards, labels, diagrams, and proof details must be readable on a 1080x1920 mobile render.
- Preserve faces, gestures, product details, proof visuals, and natural intent unless the director explicitly approves a cover, crop, or replacement.
- Section renders and final renders must pass visual inspection, not only command-line validation.

## German TTS Option

Use German TTS as a tool option when the script or on-screen material includes German text that needs spoken audio and there is no original audio for it, or when the user explicitly requests German TTS.

Director responsibilities:

- Decide whether TTS is appropriate or whether the job needs original recorded audio.
- Own the spoken German script in the playbook.
- Keep canonical brand names, domains, product names, and approved campaign copy unchanged on screen unless the user requested visual copy changes.
- Write a dedicated spoken script such as `source/voiceover-thorsten-de.txt`.
- Translate English marketing terms into natural spoken German where practical.
- For unavoidable English words, record a German phonetic pronunciation note.
- Approve the TTS script before the cutter generates audio.

Cutter responsibilities:

- Use the approved spoken script.
- Generate German audio with the configured TTS tool, for example `tools/piper/generate-thorsten-high.sh`.
- Check the exact duration with `ffprobe`.
- Update HyperFrames audio duration and timing data.
- Return the audio file, duration proof, and preview render to the director.

Do not use German TTS to replace usable original audio unless the user asks for a voiceover replacement or the director documents why the original audio is unusable.
