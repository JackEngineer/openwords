# Logical Fallacies & Cognitive Biases

> Spot logical fallacies and cognitive biases for sharper critical review, debate rigor, and decision hygiene. 35 terms.

Index: [llms.txt](../../llms.txt) · JSON: [cognitive-biases.json](../../api/domains/cognitive-biases.json)
### Strawman fallacy — `strawman-fallacy` · `verification` · Check: Quote fidelity
Deliberately distorting, exaggerating, or oversimplifying an opponent’s position into a weak "strawman" that is easy to attack, dodging the actual claim.
- Contrast: Avoid "Distort into fake target" -> Prefer "Check exact original claim"
- Do: Audit my rebuttal draft for strawman fallacies: compare each paragraph against the original quotes and flag any claim I twisted or weakened.

### Steelman argument — `steelman-argument` · `principle` · Goal: Max counter rigor
The antidote to strawmanning: before refuting an opponent, reconstruct their view into its strongest, clearest, and most defensible form to elevate reasoning quality.
- Contrast: Avoid "Attack weakest version" -> Prefer "Build strongest counter"
- Do: Do not agree with me yet. Use a steelman argument to build the strongest, best-evidenced counter-position first, then help me address each point.

### Ad hominem — `ad-hominem` · `verification` · Rule: Claim over person
Dismissing an argument by attacking the speaker’s character, identity, motive, or appearance instead of evaluating the facts and logic presented.
- Contrast: Avoid "Attack speaker character" -> Prefer "Judge evidence alone"
- Do: Review this debate transcript and community thread. Strip out every ad hominem remark and keep only valid rebuttals backed by facts and logic.

### Slippery slope fallacy — `slippery-slope-fallacy` · `verification` · Check: Step probability
Asserting without intermediate causal evidence that one small step will inevitably trigger a chain reaction ending in an extreme catastrophe, often used to halt change.
- Contrast: Avoid "Small step guarantees doom" -> Prefer "Verify each causal link"
- Do: Inspect this risk assessment for slippery slope fallacies: which catastrophic projections lack intermediate causal probabilities and rely on exaggeration?

### False dichotomy (False dilemma) — `false-dichotomy-false-dilemma` · `verification` · Fix: Map middle ground
Artificially collapsing a nuanced issue into only two extreme choices ("either A or B") while hiding middle grounds, phased rollouts, and third options.
- Contrast: Avoid "Force either A or B only" -> Prefer "Surface gray third paths"
- Do: This debate is stuck in a false dichotomy between a full rewrite and doing nothing. Suggest 3 overlooked middle-ground or incremental options.

### Appeal to authority — `appeal-to-authority` · `verification` · Check: Scope & evidence
Treating a claim as true solely because an expert, celebrity, or major brand endorsed it, without checking the supporting evidence or whether they spoke outside their domain.
- Contrast: Avoid "Expert said so it is true" -> Prefer "Test data and scope"
- Do: Review this industry memo and highlight every appeal to authority that leans on famous names without primary data or domain-relevant proof.

### Red herring — `red-herring` · `verification` · Goal: Stay on agenda
When cornered in a discussion, introducing an emotional or superficially related side issue to pull attention away from the original core question.
- Contrast: Avoid "Drop decoy topic to divert" -> Prefer "Anchor back to core issue"
- Do: Audit these meeting notes for red herrings that derailed the agenda, and pull the discussion back to the core decision that needs sign-off.

### Circular reasoning — `circular-reasoning` · `verification` · Test: Independent proof
Smuggling an unproven conclusion into the premise under different wording so the conclusion "proves" itself—sound on the surface, empty of new information.
- Contrast: Avoid "Use conclusion as premise" -> Prefer "Add external evidence"
- Do: Check my product positioning doc for circular reasoning, such as claiming "users pay more because it is premium" to justify the price point.

### Post hoc ergo propter hoc — `post-hoc-ergo-propter-hoc` · `verification` · Check: Controlled lift
Assuming that because event B followed event A, A must have caused B—ignoring confounders, seasonality, regression to the mean, and coincidence.
- Contrast: Avoid "After A means caused by A" -> Prefer "Control for confounders"
- Do: Retention rose 5% the week after our redesign. Apply a post hoc fallacy lens to list confounding external variables before attributing the lift.

### Cherry picking — `cherry-picking` · `verification` · Check: Full-cycle data
Selectively presenting only the handful of favorable data points or glowing anecdotes that support a thesis while hiding the broader baseline and counterexamples.
- Contrast: Avoid "Pick only winning samples" -> Prefer "Show full distribution"
- Do: Audit this quarterly report for cherry picking: flag any metric clipped to a flattering window and specify the full-period baseline needed.

### Whataboutism (Tu quoque) — `whataboutism-tu-quoque` · `verification` · Rule: Own the flaw
Evading criticism of one’s own flaw by pointing out that the critic or a third party has a similar problem, deflecting accountability without refuting the charge.
- Contrast: Avoid "Point at others flaws too" -> Prefer "Own and fix our issue"
- Do: Draft a candid PR response to users flagging our bug without resorting to whataboutism (do not bring up competitor bugs); focus squarely on the fix.

### Bandwagon fallacy — `bandwagon-fallacy` · `verification` · Test: Local fit & ROI
Assuming something must be true or optimal simply because most people believe or adopt it—a common trap behind tech hypes and investment bubbles.
- Contrast: Avoid "Everyone uses it so best" -> Prefer "Evaluate our own ROI"
- Do: Evaluate whether we should adopt this trending tool without falling for the bandwagon fallacy. Ignore peer adoption and argue strictly from our ROI.

### Hasty generalization — `hasty-generalization` · `verification` · Gate: Significant N
Drawing a sweeping conclusion about an entire population from just a handful of anecdotes or extreme edge cases.
- Contrast: Avoid "Tiny sample defines whole" -> Prefer "Measure true base share"
- Do: Analyze these 5 negative reviews without hasty generalization: separate isolated incidents from systemic pain points and propose a quantitative check.

### Equivocation — `equivocation` · `verification` · Rule: One term one sense
Subtly shifting the meaning of a key term between the premise and the conclusion within the same argument to produce a smooth-sounding but invalid inference.
- Contrast: Avoid "Shift word meaning mid-way" -> Prefer "Lock exact term scope"
- Do: Check these contract clauses and marketing claims for equivocation, and lock down precise definitions for terms like "unlimited", "free", and "real-time".

### Burden of proof fallacy — `burden-of-proof-fallacy` · `verification` · Rule: Claimant proves
Instead of substantiating a new claim, demanding that skeptics disprove it ("prove it’s wrong, or else it’s right").
- Contrast: Avoid "Disprove it or I am right" -> Prefer "Claimant brings first proof"
- Do: Review this feature pitch while rejecting the burden of proof fallacy: list 3 primary pieces of evidence the proposer must bring before approval.

### Genetic fallacy — `genetic-fallacy` · `verification` · Method: Blind evaluation
Judging the truth or merit of an idea solely by its origin, history, or author identity rather than evaluating the proposal on its own merits.
- Contrast: Avoid "Judge idea by its origin" -> Prefer "Score blindly on merit"
- Do: Run a blind review of these 4 architecture proposals to avoid the genetic fallacy: strip author seniority and score strictly on metrics and risk.

### Gambler's fallacy — `gamblers-fallacy` · `verification` · Math: Fixed trial odds
Believing that independent random events have a "memory" that balances streaks—for example, expecting tails to be overdue after five heads in a row.
- Contrast: Avoid "Streak must balance next" -> Prefer "Trials stay independent"
- Do: Inspect our growth experiments and ad pacing for gambler’s fallacy: separate independent random variance from genuine trend shifts.

### Nirvana fallacy — `nirvana-fallacy` · `verification` · Test: Beats status quo
Rejecting a practical, imperfect improvement by comparing it against an unrealistic utopian ideal rather than against the real-world status quo.
- Contrast: Avoid "Not perfect means reject" -> Prefer "Compare to real baseline"
- Do: Reframe team pushback on our V1 launch using the nirvana fallacy lens: separate fatal blockers from flaws we can iterate on after shipping.

### Appeal to emotion — `appeal-to-emotion` · `verification` · Test: Strip adjectives
Substituting intense feelings—fear, guilt, outrage, or pity—for objective evidence and sound reasoning to steer an audience’s verdict.
- Contrast: Avoid "Use fear or pity as proof" -> Prefer "Keep calm verifiable facts"
- Do: Strip all appeal to emotion language out of this PR and proposal memo, and rewrite it in a calm, rigorous tone grounded in facts and numbers.

### Availability heuristic — `availability-heuristic` · `verification` · Fix: Full-year frequency
Judging an event’s likelihood by how vividly or recently it comes to mind, which inflates rare dramatic risks while underweighting mundane recurring threats.
- Contrast: Avoid "Vivid memory equals high odds" -> Prefer "Rank by annual base rate"
- Do: Guard against availability heuristic in our reliability review: do not fixate only on yesterday’s incident; re-rank priorities by annual frequency and blast radius.

### Framing effect — `framing-effect` · `principle` · Fix: Dual-frame test
Identical facts trigger dramatically different risk appetites and decisions depending on how they are worded (e.g., "90% success rate" vs. "10% failure rate").
- Contrast: Avoid "Rewording flips the choice" -> Prefer "Show gain and loss sides"
- Do: Use the framing effect to draft 3 narrative variants for our pricing page—gain frame, loss-prevention frame, and time-saved frame—for an A/B test.

### Status quo bias — `status-quo-bias` · `principle` · Fix: Safe rollback path
A natural preference for leaving things as they are, even when the current state is outdated, because change feels like a loss before its benefits arrive.
- Contrast: Avoid "Change feels like a loss" -> Prefer "Offer safe parallel trial"
- Do: Design a low-friction migration path for customers hesitating due to status quo bias, including shadow trials, one-click import, and lossless rollback.

### Halo effect — `halo-effect` · `verification` · Tool: Isolated scorecard
Letting one standout trait—looks, pedigree, big-tech logo, or sleek UI—unconsciously inflate judgments across every other unrelated dimension.
- Contrast: Avoid "One shine lifts all scores" -> Prefer "Rate each axis separately"
- Do: Create a dimension-isolated scorecard to neutralize the halo effect in hiring and vendor selection so one prestige logo cannot mask execution gaps.

### Endowment effect — `endowment-effect` · `principle` · Test: Zero-base rebuy
Once people own—or feel they own—something, they value it far above its objective market price, making it unusually painful to give up or cut losses.
- Contrast: Avoid "Owned item feels worth more" -> Prefer "Test fresh buy-in price"
- Do: Apply the endowment effect to our free trial: how can users build personal data and workflows on day one so the product already feels like theirs?

### Hindsight bias — `hindsight-bias` · `verification` · Habit: Decision journal
After an outcome is known, rewriting memory to believe "I knew it all along," which erases past uncertainty and turns post-mortems into shallow hindsight.
- Contrast: Avoid "I knew it all along" -> Prefer "Restore past info limit"
- Do: Fight hindsight bias in this retrospective: reconstruct what information we actually had at decision time and separate bad process from bad luck.

### Negativity bias — `negativity-bias` · `principle` · Ratio: Bad hurts 2-5x
Negative experiences, criticism, and losses register far more intensely and persistently in memory than equivalent gains; one severe flaw takes several positives to offset.
- Contrast: Avoid "One flaw outweighs wins" -> Prefer "Eliminate top friction first"
- Do: Audit our onboarding flow with negativity bias in mind: identify the top 3 friction spikes causing frustration so we fix them before adding flashy features.

### Recency bias — `recency-bias` · `verification` · Fix: 12m rolling base
Overweighting the latest data points or recent events and extrapolating short-term noise as a permanent trend while ignoring long-cycle baselines.
- Contrast: Avoid "Last week defines the year" -> Prefer "Compare 12-month baseline"
- Do: Check this quarterly forecast for recency bias by plotting the past 7 days’ spike against the trailing 12-month baseline before adjusting targets.

### Overconfidence bias — `overconfidence-bias` · `verification` · Tool: 3-case band
Systematically overestimating one’s predictive accuracy, control, and optimistic timelines while underestimating tail risks and unknowns—often sharper in experts.
- Contrast: Avoid "Single bold point guess" -> Prefer "Give 90% range & killers"
- Do: Counter my overconfidence bias: convert this estimate into a 90% confidence range (downside/base/upside) and list 3 broken assumptions that would falsify it.

### False consensus effect — `false-consensus-effect` · `verification` · Fix: Blind user pulse
Overestimating how widely peers and target users share your tastes, habits, and pain points—the leading cause of product teams building for themselves.
- Contrast: Avoid "Assume users think like me" -> Prefer "Run quick external check"
- Do: Audit our PRD for false consensus effect: flag "users will obviously love this" assumptions born inside the team, and design a minimal validation survey.

### Self-serving bias — `self-serving-bias` · `verification` · Check: Symmetric split
Crediting personal skill and smart decisions for successes while blaming luck, market headwinds, or teammates whenever outcomes fall short.
- Contrast: Avoid "Wins are skill, fails luck" -> Prefer "Split skill and luck evenly"
- Do: Rewrite this review to strip self-serving bias: objectively split how much of our win came from tailwinds/luck and how much of our miss came from execution gaps.

### Representative heuristic — `representative-heuristic` · `verification` · Fix: Unit economics
Estimating probability by how closely something resembles a familiar stereotype ("looks like a classic hit") while ignoring the underlying statistical base rate.
- Contrast: Avoid "Looks like a hit so will win" -> Prefer "Check base rate & metrics"
- Do: Guard against representative heuristic on this partnership pitch: drop "looks just like X" analogies and return to unit economics and real retention.

### Prospect theory — `prospect-theory` · `principle` · Shape: Asymmetric S-curve
Kahneman and Tversky’s Nobel-winning model: people evaluate gains and losses relative to a mental reference point, turning risk-averse for gains and risk-seeking for losses.
- Contrast: Avoid "Safe on gains, gamble losses" -> Prefer "Reset reference to net value"
- Do: Apply Prospect Theory to our renewal flow: how can we reframe the reference point so churning feels like losing an active benefit rather than saving money?

### Fundamental attribution error — `fundamental-attribution-error` · `verification` · Order: System then person
Over-attributing others’ mistakes to personal character or incompetence while excusing our own identical slips as situational friction or bad luck.
- Contrast: Avoid "Others fail due to character" -> Prefer "Audit systems & context"
- Do: Counter fundamental attribution error in this cross-team post-mortem: inspect broken workflows, missing guardrails, and misaligned incentives before blaming people.

### Barnum effect — `barnum-effect` · `verification` · Test: Falsifiable insight
Believing vague, universally applicable statements—like horoscopes or generic AI praise—are uncanny, tailor-made insights crafted specifically for you.
- Contrast: Avoid "Generic praise feels custom" -> Prefer "Keep only falsifiable cuts"
- Do: Audit this AI-generated persona and diagnostic report for the Barnum effect: delete every platitude true of any company and keep only sharp, falsifiable calls.

### Disposition effect — `disposition-effect` · `verification` · Rule: Cut losers early
The classic investing and portfolio irrationality of selling winning assets too early to lock in gains while clinging to losing bets hoping they break even.
- Contrast: Avoid "Sell winners, hold losers" -> Prefer "Rebalance on forward odds"
- Do: Inspect our roadmap allocation through the disposition effect: are we prematurely harvesting high-growth stars while still funding chronic underperformers?
