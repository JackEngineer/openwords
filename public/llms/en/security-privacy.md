# Security & Privacy Engineering

> Harden systems with zero trust, defense in depth, threat modeling, and OWASP guards. 10 terms.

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
