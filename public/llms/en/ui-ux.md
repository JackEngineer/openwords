# UI/UX & Interaction

> Reduce perceived latency and cognitive load with resilient, accessible interactions. 43 terms.

Index: [llms.txt](../../llms.txt) · JSON: [ui-ux.json](../../api/domains/ui-ux.json)
### Perceived latency — `perceived-latency` · `principle` · 100ms instant threshold
How long a wait feels to users often matters more than actual API response time; skeleton screens, prefetching, and micro-feedback sharply reduce perceived lag.
- Contrast: Avoid "Blank wait for 800ms: Users assume it missed and double-click" -> Prefer "Instant feedback in <100ms: Progress & skeleton make it feel 2x faster"
- Do: The backend has hit a bottleneck. Optimize for perceived latency: add skeleton screens, hover prefetching, and instant click micro-interactions.

### Optimistic UI — `optimistic-ui` · `pattern`
Show success in the UI immediately when a user likes, sends, or toggles something without waiting for the server; silently roll back with a notice if the request fails.
- Do: Convert likes, bookmarks, and comment submissions to optimistic UI: update immediately on click, then auto-rollback and show a toast if the API fails.

### Graceful degradation — `graceful-degradation` · `pattern` · High core availability
When offline, on low-end hardware, lacking permissions, or facing third-party timeouts, fall back smoothly to a lean, usable baseline instead of crashing to a blank screen.
- Contrast: Avoid "API error triggers blank screen: One failure breaks the entire page" -> Prefer "Degrade to cached read-only + retry: Core reading stays intact with gentle notice"
- Do: Add graceful degradation to this component: fall back to a static card and cached data whenever WebGL is unavailable or the API times out.

### Progressive disclosure — `progressive-disclosure` · `pattern`
Show only the most frequent core actions initially and tuck advanced or rare options behind expandable controls to avoid overwhelming newcomers.
- Do: Refactor the settings page with progressive disclosure: keep only 3 core toggles on the main panel and move advanced parameters into an expandable drawer.

### Information scent — `information-scent` · `principle` · Fewer wasted clicks
How clearly button labels, icons, breadcrumbs, and previews signal what lies ahead, letting users predict the destination before clicking.
- Contrast: Avoid "Vague label "More resources": Users must guess what clicking reveals" -> Prefer "Specific "Export JSON glossary": Title, icon, and count preview the target"
- Do: Improve information scent across the navbar and cards using specific verb labels and status count badges so users know what each click does.

### Empty state — `empty-state` · `pattern` · Higher empty-state conversion
The placeholder view for empty lists, zero-result searches, or first-time visits—should offer clear guidance and a primary next action instead of dead blank space.
- Contrast: Avoid "Cold "No data" text line: New users don't know what to do next" -> Prefer "Explain why + Reset / Create CTA: Clear recovery path and quick entry point"
- Do: Add empty states to all list and search views: display a clean illustration, one-line explanation, and a primary "Create first item" button.

### Skeleton screen — `skeleton-screen` · `visual-style`
Render pulsing gray layout placeholders matching the final content shape while loading—feels smoother than a lone spinner and prevents layout shift.
- Do: Replace the full-screen loading spinner with a skeleton screen matching the card layout to ease wait anxiety and prevent CLS.

### Inline validation — `inline-validation` · `mechanism` · 60% fewer resubmits
Validate form fields right beside the input on blur or while typing so users fix errors immediately instead of hitting a wall of messages on submit.
- Contrast: Avoid "Top-level errors after submit: Users hunt back through every row" -> Prefer "Real-time field hints on blur: Error sits next to input with fix hint"
- Do: Switch the form to inline validation: show concrete fix suggestions directly beneath each input on blur rather than waiting for submit.

### Confirmation dialog — `confirmation-dialog` · `pattern` · Prevents accidental loss
Prompt an explicit dialog explaining consequences before destructive, irreversible actions like delete, unlink, or clear to prevent costly misclicks.
- Contrast: Avoid "One misclick deletes forever: Unbuffered destructive actions cause loss" -> Prefer "Focus Cancel + clear impact: Name affected items; default safe option"
- Do: Add a confirmation dialog for delete and reset actions, stating how many items are affected and styling the destructive button in red.

### Safe triangle — `safe-triangle` · `mechanism`
Creates an invisible triangular tolerance zone between a parent menu item and its submenu so diagonal cursor movement won't accidentally close the submenu.
- Do: Implement safe triangle hit detection for the nested hover dropdown so moving diagonally toward the submenu never closes it prematurely.

### Feedforward — `feedforward` · `principle` · Higher decision confidence
Preview outcomes or explain what will happen before the user acts (unlike post-action feedback), eliminating hesitation and uncertainty.
- Contrast: Avoid "Button simply says "Run": Users can't tell cost or outcome first" -> Prefer "Previews "Exports 184 terms JSON": Shows scope, time, and impact upfront"
- Do: Add feedforward previews to drag-and-drop sorting and risky buttons: highlight the drop slot and show affected scope before release.

### Positive friction — `positive-friction` · `principle` · Sharp drop in mistakes
Intentionally introduce a brief pause or typed confirmation at high-risk steps like delete, transfer, or broadcast to break muscle memory and boost trust.
- Contrast: Avoid "One-click irreversible send: Zero friction amplifies costly errors" -> Prefer "Light typed check on key steps: Add smart confirmation only where it counts"
- Do: Add positive friction to workspace deletion: require typing the project name and delay enabling the confirm button by 2 seconds.

### Cognitive load — `cognitive-load` · `principle` · Lower reading resistance
The mental effort required to parse an interface and decide; stripping decoration, grouping choices, and setting sensible defaults dramatically lowers it.
- Contrast: Avoid "14 buttons & popups competing: Working-memory overload stalls choices" -> Prefer "Single primary path & clear groups: Drop extra labels; rely on space & scale"
- Do: Audit this form's cognitive load: remove redundant helper text, apply smart defaults, and group 12 fields into 3 concise steps.

### Visual hierarchy — `visual-hierarchy` · `principle` · 3 weight & tone tiers
Guide the eye smoothly from headline to key metric to secondary actions through deliberate contrasts in type size, weight, color, and spacing.
- Contrast: Avoid "Title, body, label all same size: Hard to spot the key point at a glance" -> Prefer "3 distinct tiers: title, def, meta: F-pattern scan locks on in 1 second"
- Do: Rebuild the dashboard's visual hierarchy: spotlight one large KPI figure and tone down secondary labels and card borders.

### Fitts's law — `fittss-law` · `principle`
The larger a target and the closer it is to the cursor or thumb, the faster and more accurate the tap; place frequent actions near reachable edges with generous hit areas.
- Do: Optimize the mobile action bar using Fitts's law: put the primary submit button in the bottom thumb zone at least 48px tall.

### Hick's law — `hicks-law` · `principle`
Decision time grows with the number of choices; group options, recommend a default, and trim bloated menus to prevent choice paralysis.
- Do: Simplify the top navigation using Hick's law: consolidate 11 flat links into 4 primary groups and highlight the recommended option.

### Recognition over recall — `recognition-over-recall` · `principle` · Flatter learning curve
Surface options, recent history, and shortcut hints directly in the UI rather than forcing users to memorize commands or previous state.
- Contrast: Avoid "Memorize command flag syntax: Recall burden raises onboarding friction" -> Prefer "Show filter chips & key hints: UI surfaces choices and recent history"
- Do: Follow recognition over recall: show recent searches and common filter chips beneath the search box instead of expecting raw query syntax.

### Affordance & Signifiers — `affordance-and-signifiers` · `principle` · Obvious on first glance
Visual cues should make it obvious how an element can be used—clickable, draggable, or resizable—without needing explanatory text.
- Contrast: Avoid "Flat text reads like a paragraph: Users miss interactive controls" -> Prefer "Border, cursor & lift hint click: Drag and click cues work with zero text"
- Do: Strengthen affordance and signifiers on draggable cards and editable fields with subtle shadows, grip icons, and hover states.

### Debounce / throttle — `debounce-throttle` · `mechanism`
Debounce search inputs (fire after typing stops) and throttle scroll or resize listeners (fire on fixed intervals) to stop high-frequency events from lagging the UI or flooding APIs.
- Do: Add a 300ms debounce to the search input and a 100ms throttle to scroll listeners to prevent redundant API calls.

### Progressive enhancement — `progressive-enhancement` · `pattern` · Zero single-point failure
Ensure core content and baseline functionality work in any browser or network first, then layer animations and richer interactions onto capable devices.
- Contrast: Avoid "Missing API crashes the page: Older browsers can't access core content" -> Prefer "Semantic HTML base, layered perks: Usable everywhere, smoother on modern"
- Do: Build the comment form with progressive enhancement: guarantee native semantic submission works first, then layer live updates and rich text.

### Accessibility (a11y) — `accessibility-a11y` · `principle` · WCAG AA compliant
Support keyboard navigation, visible focus rings, screen reader semantics, colorblind-safe contrast, and reduced-motion preferences end to end.
- Contrast: Avoid "div buttons with no focus ring: Keyboard & screen reader users blocked" -> Prefer "Semantic tags, Esc close, AA contrast: Full keyboard reach, text contrast >= 4.5:1"
- Do: Complete accessibility coverage: add full keyboard focus rings, ARIA labels, WCAG AA contrast, and prefers-reduced-motion support.

### Concentric radius — `concentric-radius` · `visual-style` · Nested radius formula
Matching nested border radii via R_out = R_in + padding so curved corners sit optically parallel without pinched crescent gaps.
- Contrast: Avoid "Same radius creates crescent pinch: Uneven corner gaps feel slapped together" -> Prefer "R_out = R_in + padding: Parallel curves echo machined hardware"
- Do: Fix nested cards with concentric radius: when outer radius is 20px and padding is 8px, set the inner element radius to 12px.

### Optical alignment — `optical-alignment` · `visual-style` · Perceived center first
Nudging visually asymmetric shapes (like a play triangle) by 1–2px beyond geometric center so their visual weight feels truly balanced.
- Contrast: Avoid "Mathematically centered triangle: Looks subtly off-left to the human eye" -> Prefer "Nudged +1.5-2px right for balance: Circle and triangle share optical weight"
- Do: Apply optical alignment to the play icon triangle, shifting it +2px right so its visual center matches the enclosing circle.

### Interruptible animation — `interruptible-animation` · `mechanism` · Zero input lock
Allowing drawers, menus, and dialogs to smoothly reverse mid-flight when users interrupt an opening or closing animation.
- Contrast: Avoid "Locks until animation completes: Rapid toggling feels sluggish and stuck" -> Prefer "Reverses smoothly mid-gesture: Preserves momentum toward new target"
- Do: Build drawers and dropdowns with spring-driven interruptible animation so rapid toggles reverse seamlessly without locking.

### Undo over confirm — `undo-over-confirm` · `pattern` · One fewer modal
Executing reversible actions like archiving immediately with an Undo toast instead of nagging users with repetitive confirmation dialogs.
- Contrast: Avoid "Modal prompt on every archive: Interrupts flow and trains blind clicks" -> Prefer "Instant action with 5s Undo toast: Fluid reversible action with safety net"
- Do: Use undo over confirm for archive actions: remove the row immediately and show a 5-second Snackbar with an Undo button.

### Touch targets (44×44px) — `touch-targets-44-44px` · `principle` · WCAG / iOS guideline
Expanding clickable hit areas of small 16–20px icons to at least 44×44px with invisible padding so taps and clicks never miss.
- Contrast: Avoid "Tiny 16px clickable hit box: Frequent mis-taps on touch or fast mice" -> Prefer "Invisible 44×44px hit padding: Crisp icon visuals with generous reach"
- Do: Expand small icon buttons to 44×44px touch targets using transparent pseudo-elements while preserving compact visual size.

### 300ms delay spinner — `300ms-delay-spinner` · `mechanism` · Eliminates flash
Suppressing loading spinners for requests completing under 300ms so fast responses never cause a jarring visual flash.
- Contrast: Avoid "Flashes spinner on 180ms fetch: Brief flicker feels slow and unpolished" -> Prefer "Shows loader only after 300ms: Fast responses land cleanly in place"
- Do: Add a 300ms delay spinner rule: render results immediately for fast calls and fade in skeletons only after 300ms.

### Reward early, punish late — `reward-early-punish-late` · `principle` · Lower form anxiety
Wait until blur before flagging initial form errors, then clear the error and turn green the instant the user fixes it.
- Contrast: Avoid "Turns red on the first keystroke: Scolds users mid-typing and breaks focus" -> Prefer "Checks on blur, clears instantly: Forgiving guidance with immediate win"
- Do: Implement reward early, punish late validation: validate on blur first, then clear errors live as soon as input turns valid.

### Poka-yoke — `poka-yoke` · `pattern` · Stops mistakes early
Preventing mistakes structurally through interface constraints (disabled past dates, masked inputs) so invalid states cannot be entered.
- Contrast: Avoid "Allows past date then throws error: Relies on reactive error messages" -> Prefer "Disables invalid choices upfront: Wrong path cannot be selected at all"
- Do: Apply poka-yoke constraints to transfer forms: disable illegal option pairs, cap ranges, and auto-format numeric inputs.

### Doherty threshold — `doherty-threshold` · `principle` · < 400ms flow line
Keeping system response under 400ms maintains user flow; slower operations need optimistic feedback or explicit progress indicators.
- Contrast: Avoid "1.4s wait with zero feedback: Breaks attention and flow momentum" -> Prefer "<400ms reply or instant progress: Tight feedback keeps users in rhythm"
- Do: Treat the 400ms Doherty threshold as the UX budget, adding optimistic updates or live progress for anything slower.

### Jakob's law — `jakobs-law` · `principle` · Fits mental models
Users spend most time on other products, so familiar navigation, shortcuts, and icon behaviors outperform novel reinventions.
- Contrast: Avoid "Invents odd custom shortcuts: Forces users to relearn basic habits" -> Prefer "Honors Cmd+K / Esc / Home: Transfers muscle memory effortlessly"
- Do: Follow Jakob's law for shortcuts: use Cmd+K for search, Esc to close, and logo click to return home.

### Miller's law — `millers-law` · `principle` · 5-9 item chunks
Working memory comfortably holds 5–9 chunks at once, so long menus, forms, and lists benefit from semantic grouping.
- Contrast: Avoid "Flat wall of 20 settings: Slow scanning and missed controls" -> Prefer "4 clear semantic groups: 3-5 items per group scan instantly"
- Do: Refactor this flat 20-option panel using Miller's law into 4 labeled sections of no more than 5 controls each.

### Tesler's law — `teslers-law` · `principle` · Complexity moved down
Every system carries irreducible complexity that is either absorbed by engineers inside the product or pushed onto end users.
- Contrast: Avoid "Exposes 8 technical import fields: Dumps engineering burden onto users" -> Prefer "Auto-detects schema and encoding: Absorbs complexity inside the engine"
- Do: Apply Tesler's law to CSV import: auto-detect encoding and field mappings on the backend instead of exposing 8 flags.

### Von Restorff effect — `von-restorff-effect` · `principle` · Guides key choice
Among visually similar options, the single distinct item draws attention and recall—ideal for recommended plans and primary CTAs.
- Contrast: Avoid "Three identical pricing cards: Equal weight causes hesitation" -> Prefer "One highlighted Pro anchor: Distinct element draws instant gaze"
- Do: Use the Von Restorff effect on pricing cards: highlight only the recommended Pro tier with a bold border and primary CTA.

### Aesthetic-usability effect — `aesthetic-usability-effect` · `principle` · Polish aids usability
People instinctively perceive visually polished interfaces as easier to use and more trustworthy, even granting more forgiveness.
- Contrast: Avoid "Sloppy alignment and weak contrast: Users subconsciously doubt reliability" -> Prefer "Crisp spacing, radii, and scale: Orderly craft builds instant trust"
- Do: Honor the aesthetic-usability effect with tight spacing, strong contrast, and aligned radii to earn immediate user trust.

### Zeigarnik effect — `zeigarnik-effect` · `principle` · Boosts activation
Unfinished tasks stay active in memory and pull users back to complete them, making progress bars great for onboarding activation.
- Contrast: Avoid "Empty 0% setup checklist: No starting momentum to continue" -> Prefer "Starts pre-filled at 25%: Incomplete loop pulls to finish"
- Do: Add a Zeigarnik onboarding bar pre-credited with step 1 (25%) done to motivate users to finish the checklist.

### Serial position effect — `serial-position-effect` · `principle` · Strongest at edges
People recall the first and last items of a list best while skipping the middle—place primary navigation and key points at the edges.
- Contrast: Avoid "Hides core link in the middle: Middle entries see weakest recall" -> Prefer "Anchors key actions at both ends: Primacy and recency boost clicks"
- Do: Order the bottom tab bar via the serial position effect: anchor the core destination first and primary action last.

### Peak-end rule — `peak-end-rule` · `principle` · Shape peak & finish
Users judge an experience mainly by its emotional peak and its final moment rather than the mathematical average across every step.
- Contrast: Avoid "Task ends silently and vanishes: Flat finish sours overall impression" -> Prefer "Warm confirmation + next step: High peak and closing anchor delight"
- Do: Polish completion moments via the peak-end rule with subtle celebratory feedback and a helpful next action.

### Goal gradient effect — `goal-gradient-effect` · `principle` · Visible finish line
Motivation accelerates as people approach a finish line; showing remaining steps and milestones lifts multi-step completion rates.
- Contrast: Avoid "No hint how many steps remain: Mid-flow ambiguity triggers drop-off" -> Prefer "Shows clear remaining distance: Effort speeds up near 100%"
- Do: Display a crisp stepper bar using the goal gradient effect so users clearly feel only one step remains.

### Command palette (Cmd+K) — `command-palette-cmd-k` · `pattern` · Cuts nav depth
A keyboard-first fuzzy search dialog giving power users instant jumps to pages, actions, and settings without nested menus.
- Contrast: Avoid "Click through 4 nested menus: Mouse-heavy trips slow frequent work" -> Prefer "Cmd+K fuzzy jump in one stroke: Hands stay on home row for speed"
- Do: Add a Cmd+K command palette with fuzzy search across routes, recent docs, and quick actions.

### Hover intent — `hover-intent` · `mechanism` · Zero menu flicker
Waiting briefly (around 120ms) for the pointer to slow or pause before opening hover menus so stray cursor passes never flicker UI.
- Contrast: Avoid "Opens overlay on brief graze: Diagonal pointer sweeps cause jitter" -> Prefer "Confirms 120ms pause before open: Filters accidental passes cleanly"
- Do: Add hover intent delay to top-nav mega menus and preview cards so quick cursor sweeps do not pop overlays.

### Direct manipulation — `direct-manipulation` · `mechanism` · Act on the object
Letting users drag, resize, and inline-edit canvas objects directly with live visual feedback instead of editing numbers in separate forms.
- Contrast: Avoid "Opens modal to type start/end: Splits object from its controls" -> Prefer "Drags bar directly on canvas: Instant tactile spatial feedback"
- Do: Support direct manipulation on the timeline and kanban board via drag-to-resize and cross-column drops.

### Squint test — `squint-test` · `verification` · 3s hierarchy check
Blurring or squinting at a page to verify that primary headline, main CTA, and layout groups still stand out immediately.
- Contrast: Avoid "Blurs into an even gray mush: Equal weight obscures key focus" -> Prefer "Title and CTA still pop clearly: Hierarchy passes at a glance"
- Do: Audit the landing page with a squint test: lower secondary contrast so the primary CTA still pops while blurred.
