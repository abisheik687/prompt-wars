# ADR 002: Multi-Agent AI Reasoning & Safety Critique Pipeline

## Status
Accepted

## Context
Handling incident dispatch in mega-stadium operations (e.g. FIFA World Cup 2026) involves analyzing disparate data: inbound crowds, accessibility elevators, medical telemetry, and local staff schedules.
Directly querying a single LLM with a single prompt results in alarm fatigue, high hallucination rates, and fails safety compliance audits required for venue emergency events.

## Decision
We decouple operational decision-making into a **Multi-Agent Reasoning Pipeline**:
1. **Ingress Validator:** Parses structural JSON values using strict `Zod` schemas.
2. **Orchestrator Agent:** Matches incoming telemetry to category historical memory (digital memory lookup pulling the past similar incidents).
3. **Domain Reasoning Agents:** Runs specialized agents in parallel (Verification, Crowd Flow, Accessibility, Volunteer Dispatch, Emergency Dispatch).
4. **Safety & Critique Loop:** Ingests the compiled draft recommendation and validates it against system safety filters and physical operational constraints (e.g., lift outages, volunteer roles).
5. **Explainability Aggregator:** Strips raw CoT logs and formats output into a structured **Evidence $\rightarrow$ Constraints $\rightarrow$ Trade-offs $\rightarrow$ Decision $\rightarrow$ Impact** schema.

## Consequences
- **Commander Confidence:** Operational decisions are fully explainable, demonstrating evidence, audited constraints, and trade-offs rather than a black-box suggestion.
- **Safety Safeguard:** Emergency triggers (such as elevated heart rate wearable feeds) bypass standard commander approval queues and auto-dispatch first-responders instantly, whereas normal alerts queue for commander sign-off.
