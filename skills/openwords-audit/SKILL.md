---
name: openwords-audit
description: Audit code, UI, or copy against OpenWords verification and principle checklists for a target domain. Use for /openwords-audit.
disable-model-invocation: true
---

# OpenWords audit

Run a targeted evidence-backed review against the relevant OpenWords domain checklist.

1. Pick 1–2 matching domains (`game-feel`, `software-engineering`, `ai-agent`, `ui-ux`, `visual-design`, `graphics-cinema`, `content-growth`, `product-docs`, `audio-design`, `typography-graphic`, `security-privacy`, `mental-models`, `cognitive-biases`, `cmf-architecture`, `art-styles`, `narrative-rhetoric`, `business-strategy`, `data-statistics`, `video-animation`, `systems-complexity`, `negotiation-contracts`).
2. Run `node ../openwords/scripts/openwords.mjs audit <domain>` (or call MCP tool `get_audit_checklist`).
3. Inspect the real diff, component, or draft against each item. Keep only findings backed by a concrete file line, repro command, or rendered defect.
4. Report each proven gap with its term slug, evidence, and minimal fix. Skip items with no evidence.
