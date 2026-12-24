---
name: openwords
description: |
  Retrieves precise cross-domain mechanisms, mental models, design laws, engineering patterns, and verification checklists from OpenWords (463 terms, 16 recipes) before you build or review.
  MANDATORY: Run BEFORE implementing non-trivial UI/interaction/dialog/popover/typography, game feel/movement/combat/netcode, distributed systems/idempotency/state machines/testing, AI agent context/retrieval/evals, 3D lighting/editing/audio mixing, industrial CMF, strategic reasoning/bias review, security boundaries, or high-retention writing.
  DO NOT trigger for: typo edits, single-line renames, dependency version bumps, git chores, env config tweaks, or pure Q&A.
---

# OpenWords

Turn vague task descriptions into precise domain mechanisms before writing code or copy.

## Workflow

### 1. Translate intent and search

Translate the user's symptom into 2–5 plain mechanism or pain-point keywords, then run the bundled zero-network script:

```bash
node scripts/openwords.mjs search "<symptom>" --limit 6
```

For multi-step problems, check task recipes directly:

```bash
node scripts/openwords.mjs recipe "<task>"
```

If the host mounts the `openwords` MCP server, call `match_terms` or `get_recipe` instead. If shell tools are unavailable, read `references/recipes.md` and one matching `references/<domain>.md`.

### 2. Retrieve 2–4 high-leverage terms

Pick only the 2–4 slugs that actually change data shape, runtime behavior, layout, or checks:

```bash
node scripts/openwords.mjs retrieve "<slug1>,<slug2>,<slug3>"
```

- Skip retrieving unrelated domains or broad lists.
- Never cite an OpenWords term you did not retrieve in this session.
- If search returns no strong match, proceed normally without forcing terms.

### 3. Apply and verify

- Fold each retrieved term's directive into your implementation instead of merely naming it.
- Before finishing, run every retrieved `check` against the real diff, UI, or test output.
