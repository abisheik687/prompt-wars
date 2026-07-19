# Security Policy: StadiumOps AI Copilot

## Supported Versions
We actively maintain and support the StadiumOps AI Copilot codebase for the FIFA World Cup 2026 Smart Stadium challenge.

| Version | Supported |
| --- | --- |
| v0.1.x (RC1) | :white_check_mark: Yes |
| < v0.1.0 | :x: No |

## Implemented Security Safeguards
1. **Signature-Based Ingress Verification:** In production or when `ENFORCE_SIGNATURE=true`, the `/api/ingest/telemetry` endpoint requires an `X-GCP-Signature` header containing a SHA-256 HMAC hash of the payload computed with the webhook secret.
2. **Immutable Audit Trails:** Command center approvals and volunteer resolutions are hashed using cryptographic SHA-256 signatures combined with unique transaction properties, outputting to a signed audit trail document history.
3. **Safe Parsing & Validation:** All API routes strictly validate incoming payload shapes using `Zod` schemas, preventing SQL/NoSQL injections or unstructured schema exploitation.
4. **HTTP Security Headers:** Implemented strict headers in [next.config.ts](file:///E:/Users/Abisheik/downloads/prompt/prompt-wars/next.config.ts) including Content Security Policy (CSP), HTTP Strict Transport Security (HSTS), Frame Ancestor blocks, and Referrer limits.

## Reporting a Vulnerability
If you discover any security anomalies, prompt injections, or logic bypasses:
1. Please do not open a public GitHub issue.
2. Draft a detailed security report outlining replication steps and send it directly to the repository maintainers or hackathon security contacts.
3. We will respond within 48 hours to triage and patch any verified finding.
