# Business Strategy & Game Theory

> Analyze unit economics, LTV/CAC, runway, moats, network effects, moral hazard, and adverse selection with precision. 19 terms.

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

### Hold-up problem — `hold-up-problem` · `principle` · Guard against ex-post lock-in
Opportunistic renegotiation after one party sinks relationship-specific investments—such as custom tooling or deep platform API lock-in—deterring optimal long-term investment unless protected upfront.
- Do: Assess our deep integration with a single platform API using the hold-up problem: identify future take-rate or lock-in leverage points and design contractual or architectural safeguards.

### Costly signaling — `costly-signaling` · `mechanism` · Too costly for fakers to copy
Establishing unforgeable credibility under information asymmetry by taking actions that are economical for high-quality actors yet prohibitively expensive for low-quality imitators to fake.
- Do: Replace empty marketing claims with 3 costly signaling moves for our new SaaS product that inferior competitors cannot afford to copy.

### Winner's curse — `winners-curse` · `principle` · Highest bid overestimates value
In common-value auctions or competitive bidding with uncertain worth, the winning bidder tends to be the participant who most severely overestimated true value—winning the deal while losing money.
- Do: Apply the winner’s curse to our competitive acquisition bid: discount our optimistic projections and analyze what bad news it implies if we outbid every rival.

### Credible commitment — `credible-commitment` · `mechanism` · Irreversible stakes build trust
Deliberately restricting your own future options—via escrow deposits, binding contracts, or irreversible architecture—so counterparties believe you cannot renege when incentives later shift.
- Do: Design a credible commitment mechanism for our pricing and uptime promise so customers see structural penalties that prevent us from backing down later.

### Cheap talk — `cheap-talk` · `principle` · Discount costless talk in conflict
Costless, non-binding, unverifiable communication in game theory—useful for coordination when interests align, but rationally discounted to zero whenever parties have conflicting incentives.
- Do: Review this partnership transcript and strip out all zero-cost cheap talk, keeping only verifiable facts and binding commitments with real skin in the game.

### Backward induction — `backward-induction` · `pattern` · Reason backward from endgame
Solving multi-stage strategic games by starting at the final move, determining rational endgame choices, and working step-by-step backward to identify today’s optimal opening move.
- Do: Use backward induction on our 3-year pricing and fundraising roadmap: start from the endgame competitive response and trace back the smartest move to make today.

### Vertical integration — `vertical-integration` · `pattern` · Margin control vs fixed load
Bringing upstream production or downstream distribution in-house to eliminate double marginalization and supplier bottlenecks, weighed against heavier fixed capital and reduced agility.
- Do: Evaluate whether to vertically integrate our core compute pipeline or direct sales channel: weigh margin capture and quality control against capital lock-in.
