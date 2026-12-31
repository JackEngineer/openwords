# Data Visualization & Statistics

> Avoid statistical traps like Simpson's paradox and regression to the mean while communicating clearly with waterfalls, bullets, and heatmaps. 18 terms.

Index: [llms.txt](../../llms.txt) · JSON: [data-statistics.json](../../api/domains/data-statistics.json)
### Simpson's paradox — `simpsons-paradox` · `verification` · Disaggregate first
A statistical reversal where a trend present inside every subgroup disappears or reverses when groups are pooled due to uneven sample sizes or composition.
- Do: Check this dataset for Simpson’s paradox: compare subgroup trends against the pooled aggregate and inspect whether shifting group weights flipped the conclusion.

### Regression to the mean — `regression-to-the-mean` · `principle` · Separate noise from cause
After an unusually extreme measurement, subsequent observations naturally tend back toward the average—making reactive interventions look falsely effective or harmful.
- Do: Check whether this drop is regression to the mean: compare pre- and post-extreme measurements against a control before crediting the intervention.

### Multiple testing — `multiple-testing` · `verification` · Adjust for trials run
Running many hypothesis tests, metrics, or slices simultaneously inflates the chance of spurious "significant" hits even when no real effect exists.
- Do: Audit this analysis for multiple testing: count every metric and segment tested and account for the false-positive risk before declaring significance.

### Berkson's paradox — `berksons-paradox` · `verification` · Audit sample gating
A selection-bias illusion where two independent traits appear negatively correlated inside a filtered sample because admission depends on meeting either criterion.
- Do: Check whether this correlation stems from Berkson’s paradox: trace how records entered the sample and whether the selection gate depends on both variables.

### Bootstrap resampling — `bootstrap-resampling` · `verification` · Quantify uncertainty
Repeatedly resampling observed data with replacement to estimate uncertainty intervals for metrics without rigid parametric assumptions—using block bootstrap when time dependence exists.
- Do: Run bootstrap resampling on [metric]: specify draw count, replacement rules, and whether time-ordered data requires block resampling.

### Confounding variables — `confounding-variables` · `verification` · Isolate confounders
An unobserved third variable that drives both the apparent cause and outcome, fabricating or distorting correlation until isolated via stratification, controls, or experiments.
- Do: Identify plausible confounding variables behind [claim]: name hidden factors influencing both the putative cause and effect, and propose how to control for them.

### Cohort analysis — `cohort-analysis` · `pattern` · Expose batch shifts
Grouping users by a shared starting milestone (such as signup month) and tracking retention or value over time so aggregate averages do not hide cohort improvements or decay.
- Do: Run a cohort analysis on [product]: group users by signup month, track retention across subsequent months, and compare recent cohorts against older ones.

### Waterfall chart — `waterfall-chart` · `visual-style` · Bridge net change
A step-by-step bridge chart showing how positive and negative contributions move a starting total to an ending figure—ideal for revenue, margin, or headcount walks.
- Do: Build a waterfall chart bridging [metric] from start to finish, labeling every positive addition and negative deduction.

### Bullet graph — `bullet-graph` · `visual-style` · Compact KPI scan
A compact bar chart layering actual performance over qualitative range bands and a crisp target marker—replacing bloated gauges in dense executive dashboards.
- Do: Present [metric] as a bullet graph overlaying the actual bar, target marker, and poor/ok/good range bands for instant status scanning.

### Choropleth map — `choropleth-map` · `visual-style` · Normalize by rate
A thematic map shading geographic regions by normalized rates or densities rather than raw totals so large or populous areas do not visually distort the data.
- Do: Create a choropleth map of regional [rate], normalizing by rate instead of raw count and stating the color binning method.

### Treemap — `treemap` · `visual-style` · Part-to-whole layout
Displaying hierarchical part-to-whole data as nested rectangles whose area encodes magnitude—compact for big shares, though cluttered if too many tiny categories appear.
- Do: Visualize the composition of [total] as a treemap where rectangle area represents [value], capping top-level categories so proportions remain readable.

### Heatmap — `heatmap` · `visual-style` · Instant pattern scan
Encoding values across a two-dimensional grid with color intensity to surface clusters, cyclical rhythms, and outliers—always paired with a clear numeric color legend.
- Do: Plot [metric] across [row dimension] and [column dimension] as a heatmap with a perceptual color scale and explicit numeric legend.

### Heteroscedasticity — `heteroscedasticity` · `verification` · Use robust SE when variance fans
Non-constant residual variance across levels of an explanatory variable in regression—leaving slope estimates unbiased while corrupting standard errors, p-values, and confidence intervals.
- Do: Test this regression for heteroscedasticity by plotting residuals vs. fitted values, running a Breusch-Pagan test, and recomputing p-values with HC3 robust standard errors.

### Mixed-effects model — `mixed-effects-model` · `pattern` · Model nested repeated data
A statistical model combining shared fixed effects with group-specific random intercepts or slopes, properly analyzing nested or repeated-measures data without pseudoreplication bias.
- Do: Our data has repeated measurements per user nested across city stores; replace plain OLS with a mixed-effects model adding random intercepts for store and user.

### Parallel coordinates — `parallel-coordinates` · `visual-style` · Compare 5-15 metrics cleanly
A multivariate chart aligning 5–15 parallel vertical axes where each record traces a polyline across every dimension—ideal for spotting trade-offs, clusters, and outliers in high-dimensional data.
- Do: Visualize our 8-metric LLM benchmark table as an interactive parallel coordinates chart with axis brushing instead of an unreadable radar plot.

### Sunburst chart — `sunburst-chart` · `visual-style` · Compact multi-tier shares
A radial hierarchy visualization radiating concentric rings from parent root to child leaves where arc angle encodes proportion—compactly showing 3–4 nested budget or storage tiers with drill-down.
- Do: Replace four disconnected pie charts with a zoomable sunburst chart visualizing our 3-tier cloud spend and department budget hierarchy.

### Horizon graph — `horizon-graph` · `visual-style` · Scan 40+ series at once
A space-efficient time-series visualization that slices area charts into value bands folded into thin horizontal strips—letting you scan dozens of server or market series simultaneously.
- Do: Monitor 40 server latency series on one screen using 24px-tall horizon graphs with 3-step cool/warm color bands highlighting spikes and dips.

### Force-directed layout — `force-directed-layout` · `mechanism` · Self-clustering network map
A physics-inspired graph layout simulating node repulsion and edge springs so connected clusters naturally emerge—ideal for service topologies and knowledge graphs when guarded against hairball clutter.
- Do: Render our microservice dependency graph with a force-directed layout, tuned charge repulsion, cluster coloring, and search focus to prevent a hairball tangle.
