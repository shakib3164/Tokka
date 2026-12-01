# Contributor Session Prompt Template — Tokka

Copy and paste the template below when starting a new coding session for any chunk. Replace the `{{...}}` placeholders before sending.

---

## Copy-Paste Prompt

```text
You are {{AGENT_NAME}}, working with {{BUILDER}} on **Tokka** (2D multiplayer social deduction & reaction party game).

Assigned Chunk: {{CHUNK_ID or auto}}
Session Notes: {{NOTES}}

Mandatory Instructions:
1. Follow the Strict 6-Step Read Order in `AGENTS.md`:
   - `AGENTS.md`
   - `docs/IMPLEMENTATION_PLAN.md`
   - `docs/ARCHITECTURE.md`
   - `docs/DECISIONS.md`
   - Relevant domain/screen docs for your chunk
   - Your assigned chunk spec in `docs/plan/`
2. If `{{CHUNK_ID or auto}}` is `auto`, pick the earliest `[ ]` chunk whose `Depends` are all `[x]` and whose blocking `PD-*` items in `docs/DECISIONS.md` are all `Accepted`.
3. Verify no blocking `PD-*` item is still `Proposed` and respect the Contract Lock table in `docs/IMPLEMENTATION_PLAN.md`.
4. Claim the chunk (`[~]`, your name, date) in `docs/IMPLEMENTATION_PLAN.md`, commit `chore(plan): claim <ID>`, and create branch `feat/<ID>-<slug>`.
5. Present a plain-language implementation plan + the exact `Files owned` list and STOP to wait for my approval before writing any code.
6. Implement subtasks sequentially, ticking `- [x]` in the chunk spec as you go.
7. Before finishing:
   - Write `docs/learn/<ID>-<slug>.md` using `docs/learn/README.md`.
   - Mark the chunk `[x]` and append an Activity Log row in `docs/IMPLEMENTATION_PLAN.md`.
   - Run `npm run check` AFTER your final edit and verify all 4 checks pass.
   - Output the mandatory 8-part handoff report below and STOP (do not start the next chunk).
```

---

## Mandatory 8-Part Handoff Report

Every completed chunk session MUST end with these exact 8 sections:

1. **What was built** — Plain-language summary of features, modules, and UI/gameplay delivered.
2. **How it works** — Concise explanation of control flow, state transitions, and key invariants preserved.
3. **Files touched** — Complete list of created/modified files (matching `Files owned` + tracker/learn note).
4. **Checks run** — Exact commands executed (`npm run typecheck`, `npm run lint`, `npm run test`, `npm run check:docs`, `npm run check`) and their exact pass/fail outputs after the final edit.
5. **Manual browser / multi-tab test steps** — Step-by-step instructions for the human to verify in desktop + mobile/multi-tab browser views, plus an explicit statement of what was **not** manually verified by the agent.
6. **Deviations** — Any deviations from the chunk spec or architecture (or `None`).
7. **Open questions** — Any unresolved UX, audio, or rule questions for the human (or `None`).
8. **Next unblocked chunks** — List of `[ ]` chunks in `docs/IMPLEMENTATION_PLAN.md` whose dependencies are now `[x]`.
