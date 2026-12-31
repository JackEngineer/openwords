# Security & Privacy Engineering

> Harden systems with zero trust, defense in depth, threat modeling, and OWASP guards. 18 terms.

Index: [llms.txt](../../llms.txt) · JSON: [security-privacy.json](../../api/domains/security-privacy.json)
### Zero Trust Architecture — `zero-trust-architecture` · `principle`
Never trust, always verify: authenticate identity, device posture, and least privilege on every call, even inside private networks.
- Contrast: Avoid "Internal spoof blocked" -> Prefer "Verified pass"
- Do: Replace IP allowlists on internal admin APIs with Zero Trust identity verification and fine-grained authorization.

### Defense in depth — `defense-in-depth` · `pattern`
Layering independent defenses across network, gateway, app validation, storage, and auditing so one breached layer cannot compromise all.
- Contrast: Avoid "Stopped mid-stack" -> Prefer "Clears all layers"
- Do: Harden file uploads with defense in depth: client checks, magic-byte inspection, isolated bucket, no scripts, and malware scan.

### Threat modeling — `threat-modeling` · `verification`
Systematically mapping untrusted inputs, assets, and attack paths (e.g. STRIDE) before coding so flaws die on the whiteboard.
- Contrast: Avoid "Unprotected gap" -> Prefer "Design mitigated"
- Do: Run a lightweight STRIDE threat modeling review before coding: map trust boundaries, attack surfaces, and mitigations.

### Principle of least privilege — `principle-of-least-privilege` · `principle`
Granting each user, token, service account, or AI agent only the minimum permissions strictly required for its task—never Admin by default.
- Contrast: Avoid "Admin/* denied" -> Prefer "Read-only subset"
- Do: Enforce principle of least privilege on DB credentials: give reporting services read-only table grants instead of superuser keys.

### RBAC (Role-Based Access Control) — `rbac-role-based-access-control` · `pattern`
Organizing multi-tenant access through user → role → permission mappings instead of scattering ad-hoc if (isAdmin) checks everywhere.
- Contrast: Avoid "Privilege denied" -> Prefer "Matrix allowed"
- Do: Replace scattered hardcoded role checks with a centralized RBAC matrix enforced inside authorization middleware.

### XSS (Cross-Site Scripting) — `xss-cross-site-scripting` · `verification`
Preventing malicious scripts injected into pages from hijacking sessions via strict output escaping, HTML sanitization, and tight CSP.
- Contrast: Avoid "Script neutralized" -> Prefer "Escaped output"
- Do: Audit rich text and Markdown renderers for XSS: sanitize HTML with an allowlist and enforce a strict Content-Security-Policy.

### CSRF (Cross-Site Request Forgery) — `csrf-cross-site-request-forgery` · `verification`
Blocking cross-origin forged writes carrying victim cookies using SameSite attributes and cryptographically bound anti-CSRF tokens.
- Contrast: Avoid "Forged cookie blocked" -> Prefer "Origin verified"
- Do: Protect cookie-authenticated mutating routes against CSRF with SameSite=Lax/Strict and anti-CSRF token checks.

### SSRF (Server-Side Request Forgery) — `ssrf-server-side-request-forgery` · `verification`
Preventing attackers from tricking servers into fetching private IPs or cloud metadata (169.254.169.254) by validating resolved target IPs.
- Contrast: Avoid "169.254 blocked" -> Prefer "Public host ok"
- Do: Add SSRF protection to webhook and link-preview fetchers: resolve DNS and block private, loopback, and metadata IP ranges.

### SQL Injection — `sql-injection` · `verification`
Eliminating concatenated SQL injection vulnerabilities completely by using parameterized prepared statements and allowlisted identifiers.
- Contrast: Avoid "Concat query blocked" -> Prefer "Bound literal"
- Do: Audit dynamic search queries to eliminate string concatenation and enforce parameterized queries with column allowlists.

### Secrets management — `secrets-management` · `pattern`
Keeping keys and passwords out of source control via vaults/environment injection, scheduled rotation, and automated secret scanning.
- Contrast: Avoid "Repo commit blocked" -> Prefer "Injected rotation"
- Do: Harden secrets management by removing hardcoded keys, connecting a secrets vault, and enabling pre-commit leak scanning.

### SBOM (Software Bill of Materials) — `sbom-software-bill-of-materials` · `verification`
A machine-readable inventory listing every direct and transitive component, version, and dependency inside a software artifact so teams can rapidly triage new vulnerabilities.
- Contrast: Avoid "Opaque dependency blindspot" -> Prefer "Full transitive deps traced"
- Do: Generate or audit an SBOM for [project]: enumerate direct and transitive dependencies with exact versions and show how to match them against CVE feeds.

### VEX (Vulnerability Exploitability eXchange) — `vex-vulnerability-exploitability-exchange` · `verification`
A companion format to SBOM that explicitly states whether a known CVE in an included dependency is actually exploitable in a given product, cutting false-positive security noise.
- Contrast: Avoid "Exploitable flaw blocked" -> Prefer "Not-affected noise cleared"
- Do: Combine our SBOM with VEX to evaluate whether [CVE] actually affects [product], recording explicit status and justification.

### Non-root containers — `non-root-containers` · `pattern`
Running containerized processes under an unprivileged non-root UID to shrink blast radius and block host privilege escalation if the application is compromised.
- Contrast: Avoid "UID 0 root blocked" -> Prefer "Runs as UID 1001 safely"
- Do: Audit [Dockerfile/deployment] and convert it to non-root containers: define an explicit non-root USER, fix file ownership, and enforce runAsNonRoot.

### Image signing — `image-signing` · `verification`
Cryptographically signing container images during CI builds and verifying signatures before deployment to guarantee provenance and prevent tampered artifacts from reaching production.
- Contrast: Avoid "Unsigned image rejected" -> Prefer "Trusted build verified"
- Do: Design an image signing pipeline for [image]: define who signs at build time, how admission control verifies signatures, and how failed checks block deployment.

### Zero-Knowledge Proof (ZKP) — `zero-knowledge-proof-zkp` · `mechanism`
A cryptographic protocol allowing a prover to mathematically convince a verifier that a statement is true without revealing any underlying sensitive data—such as proving age eligibility without sharing an ID.
- Contrast: Avoid "No raw PII sent" -> Prefer "Valid, zero leak"
- Do: Design a minimal verification flow using Zero-Knowledge Proofs (ZKP) to confirm user age or account balance thresholds without ever storing raw ID documents.

### Fail-closed (Fail-safe defaults) — `fail-closed-fail-safe-defaults` · `principle`
The security mandate that when authentication, policy evaluation, or config loading errors or times out, access must default to denied (fail-closed) rather than silently permitting traffic (fail-open).
- Contrast: Avoid "Block fail-open" -> Prefer "Deny on error"
- Do: Audit our auth and risk middleware for catch blocks that silently return true, and convert every failure path into strict fail-closed denial with alerting.

### Attack surface — `attack-surface` · `verification`
The sum of all exposed entry points—open ports, public APIs, upload handlers, third-party packages, and prompt channels—where shrinking unused exposure is the highest-leverage defense.
- Contrast: Avoid "Cut unused ports" -> Prefer "Minimal surface"
- Do: Inventory the complete attack surface of this web app and AI agent before launch, marking every unused port, debug route, upload handler, and package to remove.

### Secure by default — `secure-by-default` · `principle`
Shipping software whose out-of-the-box configuration is already hardened—private visibility, HTTPS/MFA enforced, strong random secrets, debug disabled—instead of relying on users to toggle hidden security settings.
- Contrast: Avoid "No unsafe OOTB" -> Prefer "Private + HTTPS"
- Do: Audit our new-project creation and self-hosted deploy defaults against secure-by-default principles, flipping public buckets, weak passwords, and plaintext logs to safe defaults.
