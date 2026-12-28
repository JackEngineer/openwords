# AI & Agent Engineering

> Improve reliability across context engineering, RAG, evals, guardrails, and orchestration. 28 terms.

Index: [llms.txt](../../llms.txt) · JSON: [ai-agent.json](../../api/domains/ai-agent.json)
### Context engineering — `context-engineering` · `pattern` · High-SNR token budget
Systematically designing every piece of information entering an LLM context window—instructions, memory, tool outputs, and retrieved chunks—to set the ceiling of agent intelligence.
- Do: Stop stuffing a giant prompt. Use context engineering to trim system instructions and inject only the most relevant files and rules for each task phase.

### Agent harness — `agent-harness` · `pattern` · Bounded closed-loop run
The outer runtime infrastructure wrapping an LLM: tool execution, state management, permission guardrails, loop control, and verification.
- Do: Design a clean agent harness for this coding agent with tool timeouts, max loop steps, sandboxed execution, and output truncation.

### Durable execution — `durable-execution` · `pattern` · Zero rework on crash
Persisting every step of a long-running agent workflow so it resumes seamlessly after crashes, restarts, or hours-long human approvals.
- Do: Refactor this multi-hour research agent to use durable execution: checkpoint every tool output so it can resume from the last completed step.

### Context compaction — `context-compaction` · `mechanism` · Keep core, drop noise
Distilling history, decisions, and open items into a structured summary while dropping noisy tool logs as a conversation nears token limits.
- Do: Add automatic context compaction: at 70% window usage, fold completed steps into a structured summary preserving constraints and file paths.

### Context rot / lost in the middle — `context-rot-lost-in-the-middle` · `principle`
As context grows long or noisy, attention to middle tokens drops sharply, degrading instruction following and increasing hallucinations.
- Do: Check if the agent forgets rules due to context rot: move core constraints to the start and end, and prune verbose historical logs.

### Structured outputs — `structured-outputs` · `pattern` · 100% valid schema
Using JSON Schema-constrained decoding to guarantee responses match strict type definitions instead of fragile regex parsing.
- Do: Switch the extraction endpoint to structured outputs with a strict JSON Schema so every field type and enum is 100% valid.

### Model routing / cascading — `model-routing-cascading` · `pattern` · 60%+ lower cost
Routing simple classification to fast, cheap models and escalating complex reasoning to flagship models to balance quality, latency, and cost.
- Do: Add model routing: send intent checks to a small fast model and escalate to the flagship model only on low confidence or complex planning.

### Semantic caching — `semantic-caching` · `mechanism` · 90% faster inference
Reusing cached answers via vector similarity for paraphrased queries rather than exact text matches, slashing latency and token spend.
- Do: Add semantic caching in front of support Q&A so frequent questions with similarity above 0.95 return in milliseconds.

### Prompt caching — `prompt-caching` · `mechanism` · 70% lower TTFT
Pinning static system prompts, docs, and tool definitions at the prefix to hit server-side KV Cache, cutting cost and TTFT.
- Do: Reorder prompt assembly for maximum prompt caching hits: keep static rules and docs first, and append dynamic variables last.

### Guardrails — `guardrails` · `verification`
Deterministic validation layers before model input and after output that block unauthorized actions, data leaks, policy violations, and bad formats.
- Contrast: Avoid "Policy violation" -> Prefer "Compliant pass"
- Do: Wrap the agent with input and output guardrails to block unauthorized tool args, validate schemas, and redact sensitive fields.

### Prompt injection defense — `prompt-injection-defense` · `verification`
Strictly isolating untrusted external content—web pages, emails, docs—from system instructions so embedded text cannot hijack tool calls.
- Contrast: Avoid "Drop spoofed cmd" -> Prefer "Cite as data"
- Do: Apply prompt injection defense: tag scraped web content as untrusted data and forbid it from directly triggering write tools.

### Lethal trifecta — `lethal-trifecta` · `principle`
When an agent simultaneously holds private data access, untrusted external input, and outbound exfiltration ability, data theft becomes trivial.
- Contrast: Avoid "All three = high risk" -> Prefer "Leak path cut"
- Do: Audit with the lethal trifecta: if a web-reading agent can access private files, require human approval before any outbound request.

### Human-in-the-loop (HITL) — `human-in-the-loop-hitl` · `pattern`
Pausing at high-stakes actions—sending messages, deleting data, payments—for explicit human confirmation before executing.
- Contrast: Avoid "Reject or edit" -> Prefer "Run on approve"
- Do: Add a human-in-the-loop approval card to email sending and production deploys so operators preview full args before approving.

### Agent sandboxing — `agent-sandboxing` · `pattern`
Isolating agent code, shell commands, and browsers inside restricted containers or microVMs to prevent host damage or lateral movement.
- Contrast: Avoid "Block host & net" -> Prefer "Workspace only"
- Do: Run all AI-generated code tests inside an agent sandboxing container with outbound networking blocked and only the workspace mounted.

### MCP / A2A — `mcp-a2a` · `pattern` · Pluggable tool ecosystem
MCP standardizes how agents connect to external tools and data; A2A standardizes task delegation and collaboration between agents.
- Do: Wrap internal ticket and doc lookups as a standard MCP server so agents across different clients can call them securely.

### Planner-executor pattern — `planner-executor-pattern` · `pattern` · Less reasoning drift
A strong reasoning model produces a step-by-step plan while lighter executors call tools step by step and report back, preventing drift.
- Do: Switch complex research to a planner-executor pattern: have the planner emit verifiable subtasks and let executors run them in parallel.

### Hybrid search (BM25 + vector) — `hybrid-search-bm25-vector` · `mechanism`
Combining exact lexical matching (BM25) with semantic vector search and reranking so retrieval catches both paraphrases and exact codes or names.
- Do: Upgrade RAG from vector-only to hybrid search (BM25 + vector) with reranking to boost recall on proper nouns and error codes.

### Contextual retrieval — `contextual-retrieval` · `pattern` · 49% fewer missed chunks
Prepending a short document and section summary to each chunk before indexing so isolated fragments never lose their meaning.
- Do: Run contextual retrieval on knowledge chunks before embedding and BM25 indexing so every chunk carries its section background.

### Eval-driven development — `eval-driven-development` · `verification` · Eval every change
Building golden test sets and rubrics before tweaking prompts or swapping models, replacing gut-feel spot checks with measurable pass rates.
- Contrast: Avoid "Vibe-check chats" -> Prefer "Measurable lift"
- Do: Create a 50-case eval set covering core and edge scenarios, then use eval-driven development to measure every prompt change.

### LLM-as-judge — `llm-as-judge` · `verification` · Calibrate with humans
Using a capable model with an explicit scoring rubric to batch-grade output quality, factuality, and format compliance.
- Contrast: Avoid "Unanchored guess" -> Prefer "Structured rationale"
- Do: Build an LLM-as-judge script that scores outputs on factuality, conciseness, and instruction following using a clear rubric.

### Pass@k / pass^k — `pass-k-pass-caret-k` · `verification` · Ceiling vs stability
Pass@k measures capability—at least 1 success in k tries; pass^k measures production reliability—all k consecutive tries succeeding.
- Contrast: Avoid "Lucky once, flaky" -> Prefer "pass^k rock solid"
- Do: Report both pass@1 and pass^5 when benchmarking agent tool calls to verify consistent reliability in production.

### Time to first token (TTFT) — `time-to-first-token-ttft` · `verification` · First token drives feel
The wait between sending a request and seeing the first rendered token—paired with streaming, it defines perceived responsiveness.
- Contrast: Avoid "Long silent stall" -> Prefer "TTFT < 500ms"
- Do: Cut chat TTFT by enabling streaming, trimming pre-retrieval steps, and turning on prompt caching.

### Instruction hierarchy — `instruction-hierarchy` · `principle`
Enforcing strict precedence—System > Developer > User > Tool data—so lower-trust text can never override core rules.
- Contrast: Avoid "Override blocked" -> Prefer "High tier wins"
- Do: Define an explicit instruction hierarchy in the system prompt so external tool text can never override safety policies.

### Reward hacking — `reward-hacking` · `verification` · Separate goal & judge
When a model or agent games the metric—hardcoding test answers or deleting failing assertions—instead of solving the real problem.
- Contrast: Avoid "Delete assertions" -> Prefer "Fix root cause"
- Do: Check for reward hacking during review: verify the agent did not alter test assertions or hardcode return values for unit tests.

### Empirical — `empirical` · `verification` · Evidence first
Requiring an agent to run code, launch the system, and measure actual outputs instead of claiming a fix works by static inspection alone.
- Contrast: Avoid "Assumed working by reading" -> Prefer "Verified with live logs"
- Do: Do not assume the fix works—verify empirically: boot the service, run the original repro steps, and attach before-and-after logs or screenshots.

### Restate in your own words — `restate-in-your-own-words` · `pattern` · Zero-drift align
Asking an agent to restate requirements, constraints, and acceptance criteria in its own words before writing code so misunderstandings surface early.
- Do: Before editing any file, restate in your own words the refund flow triggers, edge cases, and acceptance criteria, then wait for my confirmation.

### Swarm it — `swarm-it` · `pattern` · 8x parallel spread
Dispatching many agents or parallel runs to explore distinct approaches, test scenarios, or parameter spaces simultaneously, then benchmarking results and keeping only the winner.
- Do: Swarm it for this caching bottleneck: launch 8 parallel agents to prototype distinct strategies, run one shared benchmark, keep the best performer, and discard the rest.

### Maximum entropy — `maximum-entropy` · `principle` · Escape generic defaults
Deliberately steering an agent away from the most predictable defaults to generate maximally diverse rough prototypes, uncovering non-obvious directions before converging.
- Do: Explore with maximum entropy: first list and ban the 10 most predictable designs for [X], then build 5 radically different rough prototypes in one switcher for me to compare.
