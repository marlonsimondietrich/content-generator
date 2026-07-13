# Delivery Target And QA Context

Use this contract at the start of every job and pass its compact QA Target Card to the final critic. Aspect ratio alone is not a sufficient target: the same canvas can serve different channels and content types with different pacing, safe zones, packaging, and acceptance rules.

## Contents

1. Start with a short alignment conversation
2. Delivery Target fields
3. Default target profiles
4. QA Target Card
5. Target-aware acceptance
6. Missing or conflicting targets

## 1. Start With A Short Alignment Conversation

Make the Delivery Target the director's first decision. Infer it from explicit user instructions when they are sufficient; do not ask the user to repeat information already present. Ask only when an unresolved choice would materially change the artifact, such as static carousel versus Reel, square versus vertical, or awareness versus conversion.

Start every new content-generation job with a brief, natural Mareike conversation before production. First reflect the current understanding, then ask at most three short questions that resolve the most important missing decisions. Do not present a long intake form.

Use this pattern:

```text
Bevor ich produziere, kurz mein Verständnis des Zielbilds:
- Ziel: <was der Content bewirken soll>
- Zielgruppe: <für wen>
- Kanal und Content-Typ: <z. B. Instagram Carousel, Reel oder YouTube-Video>
- Gewünschte Handlung: <was die Person danach tun soll>

Stimmt das so? Offen ist noch: <höchstens 1-3 wirklich relevante Fragen>.
```

Conversation rules:

- Lead with a concise proposed target instead of asking the user to define everything from zero.
- Reuse facts already supplied in the current request, project files, or brand context.
- Ask primarily about intended effect, audience/desired action, and delivery channel/content type when these are unclear.
- Offer two or three concrete options when that makes a decision easier, while allowing the user to answer freely.
- Keep each turn conversational and short. If more information is needed, continue in a second small exchange instead of sending a questionnaire.
- Wait for alignment before approving cutter work. If the user explicitly asks Mareike to proceed without discussion or use best judgment, record the inferred target and proceed.
- After alignment, write the confirmed Delivery Target in `08_director-playbook.md` and derive the QA Target Card from it.

Do not approve cutter work until the target is recorded in `08_director-playbook.md`. Reconfirm the target whenever the requested channel, content type, aspect ratio, or campaign objective changes.

For a multi-asset campaign, keep one shared campaign brief but create a separate Delivery Target and QA Target Card for every deliverable. A square carousel, a Reel, and a YouTube video may share the same claim and CTA while requiring different structure, duration, packaging, safe zones, and evidence.

## 2. Delivery Target Fields

Record:

- `Content Goal`: the intended outcome, such as awareness, explanation, proof, launch, lead generation, or conversion.
- `Audience`: the intended viewer and relevant viewing context.
- `Desired Action`: what the viewer should understand, feel, or do next; include the CTA when one exists.
- `Channel`: Instagram feed, Instagram Reel, TikTok, YouTube, website, paid ad, presentation, or another named destination.
- `Content Type`: post, carousel, Reel, Story, Short, YouTube video, marketing video, paid ad, or another explicit type.
- `Artifact Mode`: static, animated, or video.
- `Aspect Ratio And Canvas`: approved ratio, width, and height.
- `Duration And FPS`: when time-based.
- `Audio And Caption Expectations`: required, optional, sound-off-first, language, and TTS/voice requirements.
- `Packaging`: thumbnail, frame-0 cover, carousel slide order, poster frame, subtitles, or platform-specific exports.
- `Safe Zones And Readability`: platform UI areas, intended viewing size, and text-density constraints.
- `Success Checks`: the observable conditions QA must use to decide whether the artifact fulfills its goal.

## 3. Default Target Profiles

Use these only when they match the user's stated destination. User instructions and explicit platform specs override defaults.

| Target | Default canvas | QA emphasis |
| --- | --- | --- |
| Instagram feed post or carousel | 1:1, 1080x1080 per item | Per-slide hierarchy, sequence, swipe continuity, consistent branding, feed-safe readability, CTA on the correct slide |
| Instagram Reel, Story, TikTok, vertical Short | 9:16, 1080x1920 | Mobile safe zones, first-second hook, captions, sound-off comprehension, vertical framing, cover behavior when requested |
| YouTube or general marketing video | 16:9, 1920x1080 | Landscape hierarchy, desktop and embedded readability, audio clarity, narrative pacing, end card/CTA, no forced Instagram UI assumptions |

For a static post or carousel, mark video-only checks such as audio sync, FPS, and frame-0 integration as `not applicable`. For a motion carousel or square video, keep time-based checks but do not apply Reel-specific pacing or safe zones unless the target says so.

Do not infer content type from ratio alone. A 1:1 asset can be a post, carousel slide, or square video; a 9:16 asset can be a Reel, Story, TikTok, or Short; a 16:9 asset can be YouTube, a website hero video, a paid ad, or a presentation insert.

## 4. QA Target Card

Give the fresh critic this compact context before the first review:

```text
QA TARGET CARD
Content goal: <one sentence>
Audience: <viewer>
Desired action: <understand, feel, or do>
Channel: <destination>
Content type: <post, carousel, Reel, YouTube video, marketing video, ...>
Artifact mode: <static, animated, video>
Format: <ratio, width x height, fps when applicable>
Duration: <target/range or not applicable>
Audio/captions: <requirements or not applicable>
Packaging: <required deliverables>
Safe zones/readability: <target-specific rules>
Success checks:
- <observable goal-fit check>
- <observable channel/content-type check>
- <observable technical check>
```

The QA Target Card is required context, not creative leakage. Keep the critic independent by withholding the full playbook, script rationale, revision history, director approvals, and implementation decisions.

## 5. Target-Aware Acceptance

The critic must evaluate:

1. `Goal fit`: Does the artifact communicate the intended message to the stated audience and make the desired action clear?
2. `Delivery fit`: Is it appropriate for the stated channel, content type, artifact mode, dimensions, duration, safe zones, audio assumptions, and packaging?
3. `Execution quality`: Are layout, animation, assets, captions, audio, transitions, and technical metadata correct?

A technically valid 1920x1080 render fails when the target was an Instagram Reel. A polished 1080x1920 Reel fails when the target was a square carousel. A correctly formatted artifact can still fail when the intended message or CTA is not understandable.

Require `11_critic-report.md` to repeat the QA Target Card and include a `Target Alignment Check`. Record irrelevant checks as `not applicable` instead of failing or silently applying another format's defaults.

## 6. Missing Or Conflicting Targets

- If the user explicitly supplies goal, channel, content type, and format, record them and proceed.
- If one missing field can be safely inferred without changing the artifact, record the inference.
- Do not invent slide count, duration, organic-versus-paid placement, audio strategy, CTA, or packaging when the choice would materially change production. Resolve it before approving cutter work.
- If two instructions conflict, stop production and resolve the conflict before cutter execution.
- If the channel or content type changes after production begins, update the Delivery Target, affected cutter tasks, review criteria, and critic packet before continuing.
- For multiple deliverables, never reuse one generic QA Target Card across all outputs.
- Do not let QA invent the target after seeing the final artifact.
