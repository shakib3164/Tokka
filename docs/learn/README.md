# Learner Notes Index & Template — Tokka

Every completed coding chunk (`FND-01` through `REL-01`) MUST produce a concise 1-page learner note at `docs/learn/<ID>-<slug>.md` (matching the chunk filename). `scripts/check-docs.mjs` enforces that every `[x]` chunk (except `DOC-00`) has a corresponding note here.

---

## Standard 5-Section Template

Copy this structure into `docs/learn/<ID>-<slug>.md`:

```markdown
# <ID>: <Chunk Title>

## 1. What Was Built
2–4 sentences summarizing what was created in plain language.

## 2. Key Concepts
Bullet list of 2–4 core architectural, game-engine, rendering, or security concepts introduced in this chunk.

## 3. Data Flow
Short ASCII diagram or step-by-step trace showing how inputs/events flow through the files built in this chunk.

## 4. File Tour
Table mapping each owned file to its single responsibility.

## 5. Try It Yourself
1–2 concrete commands or browser steps a developer can run right now to see this chunk working.
```
