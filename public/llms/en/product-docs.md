# Product & Documentation

> Build lasting product value, faster onboarding, and modular documentation. 20 terms.

Index: [llms.txt](../../llms.txt) · JSON: [product-docs.json](../../api/domains/product-docs.json)
### Stored value — `stored-value` · `principle` · Drives natural return
As users spend time in a product, the data, preferences, notes, and assets they accumulate grow more valuable—naturally lifting retention and switching costs.
- Contrast: Avoid "Use once, leave nothing behind: Low switching cost, easy churn" -> Prefer "Personal glossary & history compound: Data and preferences appreciate over time"
- Do: Skip vague slogans like 'gets smarter over time' and design a concrete stored value mechanism that accumulates user glossaries and reusable templates.

### Cooperative quest — `cooperative-quest` · `pattern` · Shared team milestone
Borrowed from co-op game raids: multiple people contribute small pieces toward a shared goal, building stronger social stickiness than a plain checklist.
- Do: Turn this shared checklist into a cooperative quest with a team progress bar, per-member contributions, and a shared celebration state.

### Inverted pyramid — `inverted-pyramid` · `principle` · Answer in first 2 lines
The golden structure for news and technical docs: lead with the key conclusion and action in the opening lines, then layer context and edge cases in descending order.
- Do: Rewrite this release note using the inverted pyramid: open with the outcome and user benefit, and move technical background to the second half.

### Task analysis — `task-analysis` · `pattern` · Docs by task, not menu
Maps every step, prerequisite, and potential snag a real user hits to reach their goal before sketching UI or writing documentation.
- Do: Run a task analysis for 'new user imports data' listing every step and likely snag before designing the flow and docs.

### Carroll's minimalism — `carrolls-minimalism` · `principle` · Productive in 3 min
A technical documentation principle: get users performing a real task immediately, cut bloated theory upfront, and add rapid recovery guides for common errors.
- Do: Rewrite the quickstart using Carroll's minimalism: help users complete one real task in 30 seconds, followed by a fast troubleshooting box.

### Single-sourcing — `single-sourcing` · `pattern` · Edit once, sync all
Maintains definitions, parameter tables, and rules in one authoritative place and generates docs, comments, prompts, and help pages automatically to stop drift.
- Do: Manage API parameter docs via single-sourcing: treat the OpenAPI schema as the single truth to generate both docs and validation types.

### Topic-based authoring — `topic-based-authoring` · `pattern` · Self-contained units
Breaks long manuals into small, standalone, composable topic modules (concept, task, reference) for easier search, maintenance, and accurate RAG chunking.
- Do: Split this 10,000-word manual using topic-based authoring into standalone concept, how-to task, and API reference modules.

### Simplified Technical English — `simplified-technical-english` · `principle` · Clearer & translatable
Eliminates ambiguity with one word per meaning, active voice, and short sentences—lowering cognitive load for global readers and boosting AI instruction accuracy.
- Do: Edit this runbook and system prompt using Simplified Technical English: short sentences, active voice, and one consistent term per concept.

### Onboarding / FTUE — `onboarding-ftue` · `pattern` · Straight to core value
The first three minutes after a user enters a product, designed to remove friction and guide them straight to the core value moment (Aha Moment).
- Contrast: Avoid "8-step tooltip tour on launch: Users spam Skip and stay lost" -> Prefer "Try core action in 10 seconds: Filter, play, and copy prompts right away"
- Do: Redesign onboarding / FTUE with a preloaded interactive sample project so new users achieve a real output within 60 seconds.

### Jobs-to-be-done (JTBD) — `jobs-to-be-done-jtbd` · `pattern` · Outcomes over feature bloat
Customers do not buy features—they hire a product to finish a concrete job in a specific situation. Anchor specs on outcomes.
- Do: Skip feature checklists in the PRD and draft a Jobs-to-be-done view covering trigger, core job, and desired outcome.

### Kano model — `kano-model` · `pattern` · Balanced roadmap order
Sorting requirements into Must-haves (expected baseline), Performance (more is better), and Delighters (unexpected wins) to prioritize.
- Do: Classify these 20 backlog items with the Kano model: cover all Must-haves first, then pick two low-cost Delighters.

### Pit of success — `pit-of-success` · `principle` · Default guides right way
Designing APIs and defaults so the easiest effortless path leads straight into best practices—misuse takes deliberate effort.
- Contrast: Avoid "Defaults omit timeouts and retries: Copy-paste snippets fail in prod" -> Prefer "Default path is best practice: Misuse requires explicit override"
- Do: Shape this SDK around a pit of success: ship safe retries, timeouts, and idempotency enabled by default.

### Escape hatch — `escape-hatch` · `pattern` · Simple yet open
Keeping the default UI effortless while leaving an advanced doorway straight to raw JSON, YAML, or code so experts never hit a wall.
- Contrast: Avoid "Locked inside rigid visual panel: Power workflows hit a hard ceiling" -> Prefer "Clean UI + raw code doorway: Easy start without capping pros"
- Do: Give the visual flow builder an escape hatch so experts can drop directly into raw YAML for fine-grained edits.

### Low floor, high ceiling — `low-floor-high-ceiling` · `principle` · Welcomes pros & novices
Signature trait of great tools: beginners ship a solid result in 3 minutes (low floor) while experts craft complex mastery (high ceiling).
- Do: Evaluate the editor for low floor, high ceiling: one-click templates upfront, fine-grained controls when expanded.

### Paper cuts — `paper-cuts` · `verification` · Polish sprint sweep
Tiny recurring annoyances (covered inputs, missing copy toast, lost scroll) that seem minor individually but ruin daily craft.
- Contrast: Avoid "12 tiny focus & popup bugs: Harmless alone, grating every day" -> Prefer "Zero nagging daily rough edges: Fixing small cuts earns real love"
- Do: Run a paper cuts sprint to eliminate lost focus, missing confirmations, awkward truncations, and flaky modals.

### Friction log — `friction-log` · `verification` · Fastest UX checkup
Walking through a core flow like a brand-new user and logging every hesitation, confusing label, or stall to spot real friction fast.
- Contrast: Avoid "Blind insider guesses" -> Prefer "Catches real stumbles"
- Do: Run the onboarding flow as a first-time user and write a friction log flagging every pause or unclear label.

### Time to value (Aha moment) — `time-to-value-aha-moment` · `principle` · Compress path to Aha
Elapsed time from signup until a new user experiences the product's core Aha moment—shorter paths drive stronger retention.
- Do: Cut the 5-step survey to shrink time to value so users hit a real interactive result in under 30 seconds.

### Microcopy & verb-first labels — `microcopy-and-verb-first-labels` · `principle` · Verb-first clarity
Short button, empty-state, and error copy drives clarity—verb-first labels (Export PDF) always beat vague OK or Confirm.
- Contrast: Avoid "Vague button "OK / Confirm": Unclear what clicking will trigger" -> Prefer "Verb + noun "Export PDF": Exact action and outcome stated"
- Do: Audit microcopy across dialogs and replace vague OK/Submit buttons with verb-first labels like Save draft or Discard.

### Sensible defaults — `sensible-defaults` · `principle` · Ready out of box
Since 90% of users leave settings untouched, pre-configure the safest, most helpful defaults so everything works well out of the box.
- Contrast: Avoid "24 switches before first run: Most users never study config flags" -> Prefer "Safe presets ready immediately: Strong output with zero tuning"
- Do: Set sensible defaults for timezone, locale, and layout so zero configuration still produces great results.

### Dogfooding — `dogfooding` · `verification` · Battle-tested craft
Using your own product intensely in real daily work so the team personally feels every lag, paper cut, and awkward flow first.
- Contrast: Avoid "Happy-path demo only" -> Prefer "Exposes true friction"
- Do: Dogfood the release on live internal workflows for three days before launch and fix every rough edge exposed.
