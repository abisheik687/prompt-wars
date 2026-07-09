# PROJECT SPECIFICATION: StadiumOps AI Copilot (FIFA World Cup 2026)

## 1. Project Goal
The **StadiumOps AI Copilot** is a real-time, event-driven operational intelligence platform for stadium volunteers and venue staff. It continuously reasons over stadium telemetry, verifies incidents, retrieves historical resolutions, critiques recommendations, and outputs structured, explainable action plans.

---

## 2. Core Operational Wow Path
We are implementing the complete end-to-end "wow" path:
1. **Ingest Telemetry:** Synthetic event arrives (crowd, transit, infrastructure, medical).
2. **Verify Incident:** AI verifies that the incident is genuine by cross-referencing telemetry.
3. **Query Digital Memory:** AI queries Firestore for the past 50 similar incidents to pull historical resolutions.
4. **Contextual Analysis:** AI compiles nearby volunteer locations, schedules, and weather data.
5. **Critique & Safety Loop:** Critique agent validates safety, completeness, and constraints.
6. **Structured Explainable Decision:** Generates evidence, constraints, trade-offs, decision, and expected impact. Excludes internal raw chain-of-thought traces.
7. **Commander Approvals:** Predefined life-critical events (e.g., cardiac arrest, fire) auto-dispatch instantly. Other events require Commander manual approval.
8. **Volunteer Tasking:** Pushed to mobile PWAs for volunteer execution.
9. **Real-Time Updates:** Live map and UI sync with status changes.

---

## 3. Technology Stack
* **Framework:** Next.js 15 (App Router, Server Components), React 19, TypeScript (Strict).
* **Styles:** Tailwind CSS, shadcn/ui.
* **Database & Auth:** Firebase Auth, Firestore.
* **AI:** Vertex AI (Gemini 2.5 Flash for domain agents, Gemini 2.5 Pro for critique/orchestration).
* **GCP Services:** Cloud Tasks, Cloud Run, Cloud Logging, Cloud Monitoring, BigQuery, Looker Studio.
* **Local runtime:** Local Node.js v20.11.1 at `.\.node\node.exe`.

---

## 4. Engineering & Code Quality Standards
* **Strict Type Safety:** Zero usage of `any`. Strict TS compilation.
* **Modularity:** Single responsibility per file. Feature-first structure.
* **File Length Limit:** No file exceeds 250 lines of code.
* **Accessibility:** WCAG 2.2 AA compliant. Toggles for letter-spacing/line-height/contrast. System font overrides.
* **Security:** HMAC request signing for ingress feeds, CSP headers, immutable audit log rules.
