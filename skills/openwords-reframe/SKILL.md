---
name: openwords-reframe
description: Reframe a vague project idea with ranked OpenWords terms, cross-domain analogies, and explicit analogy limits. Use for /openwords-reframe.
disable-model-invocation: true
---

# OpenWords reframe

Start from the user's files and raw description.

1. If the description fits 2–3 distinct problems, list them first with the differentiating sign and pick the likeliest one.
2. Run `node ../openwords/scripts/openwords.mjs search "<symptom>" --limit 8` and `recipe "<symptom>"` to pull candidate mechanisms.
3. Call `retrieve` on the top 6–10 terms, ranked by how much each changes what gets built. For each, give one plain meaning and the concrete part of the user's request it sharpens.
4. Borrow 2–3 isomorphic terms from neighboring domains listed in the recipe or lexicon. State what carries over and where each analogy breaks.
5. Rewrite the user's specification using the retrieved terms. Do not cite terms you did not retrieve.
