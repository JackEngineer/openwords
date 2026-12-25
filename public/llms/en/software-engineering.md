# Software & Distributed Systems

> Prevent race conditions, vacuous tests, and brittle architecture by shifting checks left. 55 terms.

Index: [llms.txt](../../llms.txt) · JSON: [software-engineering.json](../../api/domains/software-engineering.json)
### Liveness — `liveness` · `principle` · No starvation or stall
A core property of concurrent and distributed systems: guaranteeing that good things eventually happen, so requests are processed rather than starving or stalling forever.
- Do: Audit this concurrent queue for liveness to ensure low-priority tasks never starve indefinitely under heavy load.

### Deadlock freedom — `deadlock-freedom` · `principle`
Eliminates circular waits where A waits for B's lock while B waits for A's—essential for multi-agent coordination and database transactions.
- Do: Check lock acquisition order across multi-table transactions and workers; enforce a fixed lock order or timeouts to guarantee deadlock freedom.

### Linearizability — `linearizability` · `principle`
Concurrent operations appear to execute atomically in a single global order: once a write completes, every later read sees the latest value—crucial for inventory and ledgers.
- Do: Balance deductions and inventory locks must enforce linearizability; never use an eventually consistent cache read to authorize concurrent debits.

### Vacuously true — `vacuously-true` · `verification` · Anti false-green gate
A common logic and testing trap: asserting that all elements of an empty collection satisfy a condition always returns true, producing green tests that check nothing.
- Contrast: Avoid "Silent pass on empty loop" -> Prefer "Assert length > 0 first"
- Do: Audit all new unit tests and eliminate vacuously true false positives caused by empty arrays or untriggered branches.

### Shift left — `shift-left` · `principle` · 10x lower fix cost
Moves bug discovery from production incidents and manual reviews forward into type systems, linters, local unit tests, and early development checks.
- Contrast: Avoid "Hotfix after launch" -> Prefer "Caught at compile time"
- Do: Don't let me catch this class of bug manually again—shift left by encoding the rule as a type constraint or automated CI check.

### Blue-green deployment — `blue-green-deployment` · `pattern`
Runs two identical production environments side by side; once the new release passes checks on green, traffic switches over instantly for zero downtime and fast rollback.
- Do: Design a blue-green deployment plan for this service, including health checks, traffic cutover, and a one-command rollback script.

### Feature flags — `feature-flags` · `pattern`
Merges code to production behind runtime config toggles to control who sees it, enabling gradual rollouts, A/B tests, and instant kill switches.
- Contrast: Avoid "90% Stable Version" -> Prefer "10% New Version"
- Do: Ship the new checkout flow behind feature flags with percentage-based canary rollout and an instant kill switch on errors.

### Preemptive pluralization — `preemptive-pluralization` · `pattern`
Models seemingly one-to-one relationships as one-to-many upfront (multiple addresses, roles, or workspaces) to avoid painful rewrites later.
- Contrast: Avoid "Rewrite breaks schema" -> Prefer "Scales to multi-item"
- Do: Apply preemptive pluralization to this schema: don't hardcode a single email or org column; create a join table for one-to-many support.

### Bit-for-bit identical — `bit-for-bit-identical` · `verification` · 100% deterministic
When refactoring or porting core modules across languages, requires old and new outputs to match byte for byte—not just close enough.
- Contrast: Avoid "1-bit drift fails build" -> Prefer "Hashes match exactly"
- Do: Port this parser from Python to Rust and verify against real fixtures that both outputs are bit-for-bit identical.

### Test oracle — `test-oracle` · `verification` · No circular checks
Uses a simple, provably correct reference implementation as the source of truth to cross-check a faster implementation across batches of random inputs.
- Contrast: Avoid "Self-validating tests" -> Prefer "Matches ground truth"
- Do: Write a brute-force reference algorithm as a test oracle, then fuzz the optimized implementation with 10,000 random inputs.

### Hill climbing — `hill-climbing` · `pattern` · Monotonic ascent
Runs an agent in a tight metric-driven loop making small edits against a benchmark: keep changes that improve the score, revert regressions, and converge on a peak.
- Contrast: Avoid "Revert regressions" -> Prefer "Keep higher scores"
- Do: Use hill climbing to lower query latency: change one thing per iteration, run the benchmark, keep only p99 wins, and revert immediately otherwise.

### Golden testing — `golden-testing` · `verification` · Locks past quality
Saves human-approved outputs as golden snapshots and diffs future runs automatically against them to catch subtle regression bugs.
- Contrast: Avoid "Flag field mismatch" -> Prefer "No unexpected diff"
- Do: Add golden testing for PDF rendering and report exports, saving the current verified output as baseline snapshots for regression diffs.

### Tautological tests — `tautological-tests` · `verification` · Cut zero-signal tests
A classic AI-generated anti-pattern: configuring a mock to return 42 and then asserting it returns 42, verifying zero real business logic.
- Contrast: Avoid "Assert x === x" -> Prefer "Test observable output"
- Do: Remove all tautological tests that only assert mock return values, and replace them with behavioral assertions on real edge cases and state changes.

### Make impossible states unrepresentable — `make-impossible-states-unrepresentable` · `pattern`
Uses discriminated unions or state machines so invalid combinations—like loading, failed, and succeeded all at once—cannot compile.
- Contrast: Avoid "Blocks loading+done" -> Prefer "Only 4 valid states"
- Do: Refactor this request state type to make impossible states unrepresentable using a discriminated union instead of loose boolean flags.

### Parse, don't validate — `parse-dont-validate` · `pattern`
Parses untrusted boundary input directly into strongly typed domain objects, eliminating scattered defensive null checks inside business logic.
- Contrast: Avoid "Reject bad shape" -> Prefer "Trusted strict types"
- Do: Apply parse, don't validate at the API boundary: parse payloads with Zod into domain types so internal functions trust them without extra checks.

### Audit log — `audit-log` · `pattern`
Creates an immutable record of who changed what resource and when, powering security accountability, compliance audits, and incident forensics.
- Contrast: Avoid "Block edit/delete" -> Prefer "Save actor & time"
- Do: Add an immutable audit log to all permission and billing mutations capturing actor, before/after snapshots, timestamp, and request ID.

### Local-first — `local-first` · `pattern` · Local read < 5ms
Reads and writes local storage first for zero latency and offline availability, then syncs deltas and resolves conflicts with the cloud in the background.
- Do: Build the note editor as local-first: persist edits immediately to IndexedDB so it works offline and reconciles on reconnect.

### Event-sourced — `event-sourced` · `pattern` · Point-in-time rebuild
Stores every state transition as an immutable event instead of overwriting current state, enabling history replay, auditing, and rebuilding projections anytime.
- Do: Model order lifecycle changes as event-sourced records so any historical state can be replayed for debugging and reconciliation.

### AuthN vs AuthZ — `authn-vs-authz` · `pattern`
Strictly separates who you are (Authentication) from what data you may access (Authorization) to prevent privilege-escalation bugs.
- Contrast: Avoid "Forbidden 403" -> Prefer "Identity + scope OK"
- Do: Audit all API endpoints to separate AuthN vs AuthZ: check login state and enforce row-level resource ownership in the query layer.

### Explicit state machine — `explicit-state-machine` · `pattern`
Defines complex workflows with explicit state enums and valid transition tables, replacing fragile webs of ad-hoc boolean flags.
- Contrast: Avoid "Drop illegal jump" -> Prefer "Valid jump only"
- Do: Refactor the payment and refund flow into an explicit state machine listing allowed events and valid target states for every stage.

### Control plane vs data plane — `control-plane-vs-data-plane` · `pattern` · Traffic survives fault
Isolates low-frequency config and policy management (control plane) from high-frequency request forwarding (data plane) so admin outages never take down traffic.
- Do: Split the architecture into control plane vs data plane: push config updates asynchronously to cache with zero hot-path dependency on the admin DB.

### I/O bound vs compute bound — `i-o-bound-vs-compute-bound` · `principle` · No cross-blocking
Identifies whether a bottleneck waits on network/disk I/O or burns CPU cycles, so you pick async concurrency and caching versus threading or better algorithms.
- Do: Profile whether this endpoint is I/O bound or compute bound before choosing concurrent batching or parser optimization.

### Chaos engineering — `chaos-engineering` · `verification` · Proven resilience
Intentionally injects latency, network drops, and node failures in controlled environments to expose weak spots and prove recovery paths work.
- Do: Write chaos engineering tests that inject random timeouts and 503 responses on downstream APIs to verify circuit breakers and retries.

### Observability — `observability` · `pattern` · Fast root-cause fix
Combines structured Logs, Metrics, and distributed Traces so engineers can diagnose unknown production failures straight to their root cause.
- Do: Add observability to the core pipeline with propagated trace_id, structured JSON logs, and per-stage latency histograms.

### Idempotency — `idempotency` · `principle` · Zero double-charge
Ensures retrying the same request after a timeout leaves the system in the exact same state as executing it once—never double-charging or duplicating records.
- Do: Add idempotency key validation to billing and webhook handlers so network retries can never double-charge or duplicate entries.

### Workflow orchestration — `workflow-orchestration` · `pattern` · Resume on failure
Coordinates multi-step async jobs durably with retries and recovery (such as Temporal or durable execution) so mid-flight crashes never corrupt state.
- Do: Convert this multi-step approval and webhook pipeline to workflow orchestration so failed steps resume from checkpoints instead of restarting.

### PII / secret redaction — `pii-secret-redaction` · `pattern`
Automatically detects and masks phone numbers, IDs, tokens, and API keys before they hit logs, error trackers, or model context windows.
- Contrast: Avoid "Block raw leak" -> Prefer "Emit sk-*** / 138****"
- Do: Add PII/secret redaction middleware to logs and error reporting to mask emails, phone numbers, and API keys before storage.

### Schema versioning — `schema-versioning` · `pattern`
Tags database tables, API payloads, and messages with explicit version numbers and backward-compatible migrations so rolling upgrades don't break old clients.
- Contrast: Avoid "Reject bad version" -> Prefer "Upgrade to v2"
- Do: Add schema versioning fields to event payloads and persisted JSON, along with lossless v1-to-v2 compatibility migrations.

### Property-based testing — `property-based-testing` · `verification` · Finds blind spots
Replaces hand-picked examples with mathematical or business invariants, automatically generating hundreds of edge-case inputs to stress-test them.
- Contrast: Avoid "Minimal failing case" -> Prefer "All round-trips hold"
- Do: Add property-based testing for serialization and money-splitting functions using 1,000 random inputs to verify conservation of totals and round-trip fidelity.

### Mutation testing — `mutation-testing` · `verification` · Mutation Score
Automatically injects tiny faults into source code (such as flipping > to >=) and checks whether tests fail, measuring how strong the test suite really is.
- Contrast: Avoid "Survivor shows gap" -> Prefer "Mutant caught by red"
- Do: Run mutation testing on the core billing module to expose weak tests that stay green even when logic is subtly broken.

### Characterization test — `characterization-test` · `verification` · Safe refactor net
Captures the exact current inputs and outputs of legacy black-box code before refactoring, locking in existing behavior against accidental changes.
- Contrast: Avoid "Behavior drifted" -> Prefer "Same external output"
- Do: Before refactoring this legacy settlement code, add characterization tests locking down every current edge-case output.

### Metamorphic testing — `metamorphic-testing` · `verification` · Testable sans oracle
When single outputs have no known exact answer, checks invariant relations between transformed inputs and outputs—such as adding a search filter never increasing results.
- Contrast: Avoid "Breaks monotonicity" -> Prefer "Doubled input scales"
- Do: Use metamorphic testing on search and ranking APIs: adding a stricter filter must always return a subset of the original results.

### Hermetic tests — `hermetic-tests` · `verification` · Flake Rate ≈ 0%
Isolates tests from external networks, real system clocks, global env vars, and prior test state so runs stay 100% deterministic anywhere.
- Contrast: Avoid "Flaky network fail" -> Prefer "Same result anywhere"
- Do: Turn these flaky integration tests into hermetic tests by isolating clocks, random seeds, and temp databases so they pass offline.

### Warm rollback — `warm-rollback` · `pattern` · MTTR < 2s
Keeps warmed caches and connection pools alive when reverting to a previous release, preventing cold-start spikes from hammering the database.
- Do: Design rollback procedures with warm rollback so reverting doesn't stampede the database with cold caches.

### Shadow quorum — `shadow-quorum` · `pattern` · Users see primary
Adds shadow replicas to validate consistency and latency asynchronously before changing a consensus or storage cluster, catching split-brain risks off the hot path.
- Do: Attach a shadow quorum before leader failover or cluster scaling to measure replication lag and consistency before cutting traffic.

### Backpressure — `backpressure` · `mechanism` · Stops OOM queues
Signaling upstream producers to slow down or shed load when downstream consumers lag behind, preventing unbounded queues and OOM crashes.
- Do: Add backpressure to the stream worker pipeline: pause pulling and return 429 once backlog exceeds threshold.

### Circuit breaker — `circuit-breaker` · `pattern` · Stops cascading outages
Tripping open after repeated downstream failures to fail fast with a fallback, then probing recovery in half-open state to halt cascades.
- Do: Wrap external payment calls in a circuit breaker that trips at >50% failure over 30s and serves a graceful fallback.

### Bulkhead pattern — `bulkhead-pattern` · `pattern` · Contains local failure
Isolating thread pools, connections, and quotas per domain—like watertight ship hulls—so one failing subsystem cannot sink core paths.
- Do: Apply the bulkhead pattern to separate report-export DB pools from checkout traffic so slow queries never block orders.

### Outbox pattern — `outbox-pattern` · `pattern` · Zero lost events
Committing business state and outgoing event records inside one local DB transaction, then relaying reliably to a broker asynchronously.
- Do: Adopt the transactional outbox pattern for order Kafka events so DB writes and emitted messages never diverge.

### Saga pattern — `saga-pattern` · `pattern` · Lock-free consistency
Splitting long cross-service transactions into local steps paired with compensating rollback actions triggered in reverse on failure.
- Do: Coordinate inventory, payment, and loyalty steps as a Saga with reverse compensations instead of holding distributed locks.

### Dead-letter queue (DLQ) — `dead-letter-queue-dlq` · `pattern` · Healthy lane unblocked
Routing poison-pill messages that fail repeated retries into an isolated inspection queue so healthy traffic keeps flowing uninterrupted.
- Do: Attach a dead-letter queue to async jobs: move payloads failing 5 exponential retries into DLQ and fire an alert.

### Optimistic concurrency control — `optimistic-concurrency-control` · `mechanism`
Reading without locks and guarding updates with a version/ETag check—retrying on conflict—for high throughput under low contention.
- Contrast: Avoid "Conflict retry" -> Prefer "Version match"
- Do: Guard inventory updates with optimistic concurrency control (WHERE id=? AND version=?) instead of long table locks.

### Pessimistic locking — `pessimistic-locking` · `mechanism`
Acquiring an exclusive row lock (SELECT ... FOR UPDATE) at read time until commit—ideal for hot ledger balances with heavy contention.
- Contrast: Avoid "Queued wait" -> Prefer "Serial commit"
- Do: Use pessimistic locking with deterministic account ID ordering on balance debits to avoid overdrafts and deadlocks.

### Consistent hashing — `consistent-hashing` · `pattern` · Minimal key rebalance
Hash-ring sharding with virtual nodes so adding or losing a cache node remaps only a tiny fraction of keys instead of triggering a stampede.
- Do: Route cache shards via consistent hashing with virtual nodes so scaling events avoid massive cache misses.

### CRDTs (Conflict-free replicated data types) — `crdts-conflict-free-replicated-data-types` · `pattern` · Conflict-free offline sync
Data structures that accept concurrent offline edits in any order and mathematically converge to one conflict-free state on sync.
- Do: Use CRDTs (such as Yjs or Automerge) for real-time collaborative editing so offline peers merge cleanly on reconnect.

### Distributed lock — `distributed-lock` · `mechanism`
Coordinating mutual exclusion across instances using expiring leases and monotonic fencing tokens to block stale split-brain writes.
- Contrast: Avoid "Stale write blocked" -> Prefer "Fresh token runs"
- Do: Protect distributed cron jobs with a lease-based distributed lock and fencing tokens to block duplicate execution after GC pauses.

### Exactly-once vs at-least-once delivery — `exactly-once-vs-at-least-once-delivery` · `principle` · Zero double effects
Networks rarely guarantee pure transport exactly-once delivery, so combine at-least-once delivery with idempotent consumers instead.
- Do: Pair at-least-once delivery with consumer idempotency keys rather than trusting broker flags alone to prevent double billing.

### Sharding vs partitioning — `sharding-vs-partitioning` · `pattern` · Archive vs write scale
Partitioning splits tables inside one DB for faster retention and queries; sharding spreads data horizontally across machines for write scale.
- Do: Partition audit logs monthly inside one DB first, only moving to cross-node sharding once single-node writes saturate.

### P99 / tail latency — `p99-tail-latency` · `verification` · Watch tail quantiles
Fast averages hide severe fan-out delays; tracking the 99th percentile catches the 1% slow calls that stall almost every user request.
- Contrast: Avoid "1% stalls everyone" -> Prefer "Stable P99 bound"
- Do: Optimize P99 tail latency instead of averages by profiling GC pauses, slow queries, and cold starts.

### Cold start — `cold-start` · `mechanism` · Cuts init latency
Extra latency paid when scale-to-zero serverless containers boot runtimes and open connections on the first request, causing P99 spikes.
- Contrast: Avoid "First-hit spike" -> Prefer "Critical paths warm"
- Do: Trim edge function cold start by shrinking bundles, lazy-loading heavy SDKs, and keeping minimal warm instances.

### High cardinality metrics — `high-cardinality-metrics` · `verification` · Split metrics & logs
Putting unbounded values like user_id or order_id into metric labels blows up TSDB memory—route high-cardinality fields to logs or traces.
- Contrast: Avoid "TSDB memory blowup" -> Prefer "Bounded time series"
- Do: Audit Prometheus labels to drop high cardinality fields like user_id and dynamic URLs, moving them to structured logs.

### Canary deployment — `canary-deployment` · `pattern` · Fast safe rollback
Routing 1–5% of live traffic to a new release while watching error rates and latency before ramping up to 100%, limiting blast radius.
- Do: Ship production changes via canary deployment: shift 5% traffic for 15 minutes with automatic rollback on error spikes.

### CQRS (Command Query Responsibility Segregation) — `cqrs-command-query-responsibility-segregation` · `pattern` · Reports never block TX
Separating transactional write models from denormalized read query projections so heavy reporting never drags down core writes.
- Do: Apply CQRS to heavy admin reports: keep writes normalized and project asynchronously into a fast read store.

### Token bucket / leaky bucket — `token-bucket-leaky-bucket` · `mechanism` · Keeps load smooth
Token buckets permit controlled bursts for API gateways; leaky buckets emit traffic at a steady paced rate to shield fragile downstreams.
- Do: Rate-limit public APIs with a token bucket for healthy bursts and smooth outbound webhooks with a leaky bucket.

### Write skew — `write-skew` · `verification`
Two snapshot-isolation transactions reading the same baseline and updating distinct rows that jointly break a cross-row invariant.
- Contrast: Avoid "Prevents double off" -> Prefer "Invariant holds"
- Do: Check shift-scheduling and quota endpoints for write skew, upgrading to Serializable isolation or explicit locks when needed.
