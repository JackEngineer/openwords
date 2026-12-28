# Business Strategy & Game Theory

> Analyze unit economics, LTV/CAC, runway, moats, network effects, moral hazard, and adverse selection with precision. 12 terms.

Index: [llms.txt](../../llms.txt) · JSON: [business-strategy.json](../../api/domains/business-strategy.json)
### Unit economics — `unit-economics` · `principle` · Positive before scale
Evaluating revenue and direct costs on a single customer or transaction basis rather than aggregate revenue to test whether scaling actually amplifies profit or losses.
- Do: Break down the unit economics of [business]: calculate per-customer revenue, variable costs, and contribution margin to test whether growth stays profitable at scale.

### Customer acquisition cost (CAC) — `customer-acquisition-cost-cac` · `verification` · Pair with LTV
The average sales and marketing spend required to acquire one new paying customer, meaningful only when compared against the customer’s downstream lifetime value.
- Do: Calculate CAC for [channel]: divide fully loaded channel spend by new paying customers and compare it against downstream customer contribution.

### Customer lifetime value (LTV) — `customer-lifetime-value-ltv` · `verification` · Target LTV/CAC >= 3x
The total revenue or gross profit a customer is expected to generate over their entire relationship, driven by order size, frequency, retention, and margin.
- Do: Estimate LTV for [segment]: state your ARPU, purchase frequency, retention, and gross margin assumptions, then compare LTV against CAC.

### Churn — `churn` · `verification` · Plug leaks early
The share of customers or subscribers who cancel or leave within a given period—a core retention health metric that headline acquisition numbers can easily mask.
- Do: Calculate churn for [product]: define the window, denominator, and churn event clearly, separating voluntary cancellations from failed renewals.

### Burn rate — `burn-rate` · `verification` · Cash outflow pace
The speed at which a company spends net cash each month—distinguishing gross burn from net burn—to verify whether top-line growth is financially sustainable.
- Do: Compute the burn rate for [company]: subtract monthly cash inflows from outflows and clearly separate gross burn from net burn.

### Runway — `runway` · `verification` · Plan downside buffer
The number of months a company can operate before running out of cash at its current net burn rate, guiding fundraising, profitability, and cost-cutting deadlines.
- Do: Calculate runway for [company]: divide available cash by monthly net burn rate and include a conservative downside scenario.

### Product-market fit — `product-market-fit` · `principle` · Gate before scaling
The state where a product satisfies a strong market demand so well that users retain organically and recommend it without constant subsidies—the prerequisite to scaling spend.
- Do: Evaluate whether [product] has reached product-market fit using cohort retention, organic usage, and user disappointment if the product disappeared—not raw signups.

### Moat — `moat` · `pattern` · Compounding barrier
A structural competitive advantage—such as network effects, switching costs, scale economies, or proprietary assets—that protects long-term margins even when rivals copy features.
- Do: Analyze the moat of [company]: pinpoint its structural source, estimate the cost for rivals to replicate it, and judge whether it widens or erodes over time.

### Switching costs — `switching-costs` · `mechanism` · Retention friction
The total financial, time, data-migration, retraining, and workflow disruption cost a customer pays to switch to an alternative—explaining why users stay even when rivals look better.
- Do: Audit switching costs for leaving [product]: separate data migration, retraining, workflow rewiring, and integration risks.

### Network effects — `network-effects` · `mechanism` · Solve cold start first
A compounding mechanism where each additional participant increases the product’s value for existing users, creating a powerful flywheel once the cold-start hurdle is cleared.
- Do: Assess whether [product] has genuine network effects: verify if each new user increases value for existing users and pinpoint which side blocks cold start.

### Moral hazard — `moral-hazard` · `principle` · Align post-deal risk
Post-agreement behavior shift where a party shielded from the full cost of failure takes greater risks because someone else bears the downside.
- Contrast: Avoid "Insulated downside -> reckless risk" -> Prefer "Co-pay & skin-in-the-game align incentives"
- Do: Audit [policy/contract] for moral hazard: identify who is protected, who bears the downside, and how behavior shifts once protection applies.

### Adverse selection — `adverse-selection` · `principle` · Pre-deal screening
Pre-agreement information asymmetry where the less-informed side disproportionately attracts higher-risk or lower-quality counterparties, driving good participants out.
- Contrast: Avoid "Hidden traits -> high-risk pool joins" -> Prefer "Pre-deal screening & tiered pricing"
- Do: Check [market/hiring funnel] for adverse selection: identify which side holds hidden information and why higher-risk candidates self-select in.
