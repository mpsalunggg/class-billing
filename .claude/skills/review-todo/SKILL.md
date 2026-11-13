---
name: review-todo
description: Review docs/TODO.md against the code and docs/ARCHITECTURE.md. Ticks items that are really done, unticks items that are ticked but not done, and adds/removes items so the TODO matches the architecture. Use when the user runs /review-todo or asks to review or sync the TODO.
disable-model-invocation: true
---

# Review TODO

Sources of truth, in order: the code in the repo, then `docs/ARCHITECTURE.md`, then `docs/DECISIONS.md`. `docs/TODO.md` must reflect them, never the other way round.

## Steps

1. Read `docs/TODO.md`, `docs/ARCHITECTURE.md` and `docs/DECISIONS.md`.
2. For every item, find evidence in the repo (file, migration, function, route, component). An item is done only when the evidence exists and covers the whole item, not part of it.
   - Done with evidence → `- [x]`
   - Ticked but no or partial evidence → set back to `- [ ]`
   - Doc items (README, ARCHITECTURE, DECISIONS) are done only when the doc matches the current code.
3. Compare TODO with ARCHITECTURE:
   - Something in ARCHITECTURE (table, column, constraint, function, trigger, view, RLS rule, backend module, frontend feature folder) with no TODO item → add a short item in the right section.
   - A TODO item for something ARCHITECTURE no longer has → remove it.
   - Don't add anything that isn't in ARCHITECTURE or DECISIONS.
4. Keep the existing format: same sections, short bullets, `- [ ]` on the left, no new sections unless ARCHITECTURE adds a new area.
5. Report in chat as a short table: item → change (ticked / unticked / added / removed) → evidence path or reason. Don't commit.
