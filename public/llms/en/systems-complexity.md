# Systems Dynamics & Complexity

> Analyze nonlinear dynamics and adaptation with hysteresis, stigmergy, requisite variety, ergodicity, phase transitions, and emergence. 10 terms.

Index: [llms.txt](../../llms.txt) · JSON: [systems-complexity.json](../../api/domains/systems-complexity.json)
### Hysteresis — `hysteresis` · `principle` · Path-dependent loop lag
A system whose state depends on its history so reversing an input does not immediately restore the prior state—explaining sticky churn after price hikes and why thermostats use separate on/off thresholds.
- Do: Analyze why reverting our price hike did not bring churned users back using hysteresis, and design separate trigger and recovery thresholds to prevent oscillation.

### Stigmergy — `stigmergy` · `mechanism` · Indirect trace coordination
Indirect coordination where agents leave persistent traces in a shared environment—like ant pheromones or repo issue boards—triggering follow-up actions without costly point-to-point meetings.
- Do: Replace chatty multi-agent ping-pong with stigmergy: coordinate agents indirectly through a shared task board, inline code markers, and test status artifacts.

### Ashby's Law of Requisite Variety — `ashbys-law-of-requisite-variety` · `principle` · Variety absorbs variety
Ashby’s cybernetic law stating that only variety can absorb variety: a regulator must possess at least as many distinct response states as the disturbances it faces, or it must attenuate incoming variety.
- Do: Diagnose why our static moderation rules miss new abuse patterns using Ashby’s Law of Requisite Variety, and decide where to expand response states vs. attenuate input variety.

### Conant-Ashby Theorem — `conant-ashby-theorem` · `principle` · Regulator needs system model
The cybernetic theorem proving that every good regulator of a system must contain a model of that system—meaning management, prompts, or automation are capped by how accurately you model underlying causality.
- Do: Stop patching heuristics blindly; apply the Conant-Ashby Theorem to map the core state variables and causal model of our pricing engine before designing control rules.

### Ergodicity — `ergodicity` · `principle` · Survival beats ensemble EV
Whether the ensemble average across many players equals the time average of one player repeating the game; in multiplicative systems with ruin risk, positive expected value still bankrupts individuals over time.
- Do: Re-evaluate this high-upside leveraged bet using ergodicity: calculate the multiplicative time average and survival probability over N rounds instead of single-round EV.

### Path dependence — `path-dependence` · `principle` · Spot irreversible lock-ins
Early contingent decisions become locked in through self-reinforcing network effects, tooling, and switching costs, persisting long after objectively superior alternatives emerge.
- Do: Audit our architecture and pricing choices for path dependence: flag one-way doors that will lock us in three years from now and add clean decoupling seams early.

### Homeostasis — `homeostasis` · `mechanism` · Self-stabilizing feedback
A system’s capacity to keep vital internal variables within a healthy band through continuous negative feedback despite external shocks—while guarding against rigid homeostasis that blocks healthy adaptation.
- Do: Design a homeostatic negative-feedback control loop for our high-traffic service so latency and queue depth self-stabilize during traffic spikes without manual firefighting.

### Strange attractor — `strange-attractor` · `principle` · Bounded chaotic oscillation
A fractal trajectory in phase space where a chaotic system never repeats identically and remains sensitive to initial conditions yet stays trapped oscillating inside a recognizable bounded pattern.
- Do: Stop treating each crisis as isolated; map the state variables behind our recurring team and revenue cycles as a strange attractor to see what traps the orbit.

### Phase transition — `phase-transition` · `principle` · Abrupt shift at tipping point
An abrupt qualitative shift in a system’s macro-structure when a continuous parameter—such as temperature, user density, or team headcount—crosses a critical threshold.
- Do: Evaluate what breaks when our team scales from 20 to 80 people using phase transitions: pinpoint linear workflows that fail abruptly past the tipping point.

### Emergence — `emergence` · `principle` · Complex order from local rules
Macro-level properties or complex order arising spontaneously from many simple entities interacting via local rules—phenomena that cannot be deduced by inspecting a single part in isolation.
- Do: Instead of hard-coding global outcomes, design 3 to 5 simple local interaction rules that let this sandbox economy or multi-agent market exhibit rich emergence.
