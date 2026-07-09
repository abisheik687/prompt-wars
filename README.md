# StadiumOps AI Copilot — Stadium Intelligence & Operational Triage

An event-driven, multi-agent AI operational reasoning platform designed for venue commanders and field volunteers at the **FIFA World Cup 2026**.

---

## 1. Problem Statement & Architecture
Mega-events like the FIFA World Cup suffer from communication silos and alarm fatigue. Venue control rooms are flooded with raw, disconnected signals (broken elevators, metro delays, gate queues, heart rate warnings). 

**StadiumOps AI Copilot** connects these signals. It queries historical memory (past resolutions), runs specialized domain reasoning agents in parallel, safety-critiques the plan, and provides commanders with a structured, explainable decision path.

---

## 2. Interactive "Wow" Path Demo (Run in under 2 minutes)
To experience the entire telemetry-reasoning-dispatch-resolution loop in the UI:
1. **Boot the Platform:** Run `.\.node\npm.cmd run dev` and navigate to `http://localhost:3000`.
2. **Trigger Telemetry:** Under **SYNTHETIC TELEMETRY TRIGGERS**, click **Trigger Gate B Flow (180/m)**.
3. **Inspect the AI Decision:** In 2 seconds, an alert (`INC-...`) will appear in the queue. Select it to load the **EXPLAINABLE AI DECISION MATRIX** on the right:
   * **Evidence:** Inbound density, metro delay, rain cluster.
   * **Constraints:** ADA elevators offline, available volunteers.
   * **Trade-offs:** Rerouting increases walking distance but reduces gate bottle-neck by 37%.
   * **Decision:** Open Gate C and dispatch volunteers.
4. **Approve Dispatch:** Click **Approve Dispatch**. The action status changes to **Dispatched**.
5. **Simulate Volunteer PWA:** In the right-hand **VOLUNTEER PWA SIMULATOR** phone panel, select the volunteer assigned (e.g., **Yuki**). Review the task pushed to their mobile phone.
6. **Resolve Incident:** Click **Mark Task Resolved** on the phone. The alert immediately disappears from the Commander's list, the map updates to idle status, and the volunteer status resets to Standby.
7. **View AI Metrics:** Click the **AI EVALUATION** and **EXECUTIVE PORTAL** tabs at the top to see dynamic KPI graphs and acceptance rates update in real-time.

---

## 3. System Diagrams

### Ingestion & Reasoning Flow
```mermaid
graph TD
    Ingest[Ingested Telemetry] --> Orchestrator[Orchestrator Agent]
    DB_History[(Firestore History)] -.->|Query Past 50 Incidents| Orchestrator
    
    subgraph Domain Reasoning Agents
        Orchestrator --> AgentVer[Verification Agent]
        Orchestrator --> AgentCrowd[Crowd Flow Agent]
        Orchestrator --> AgentAcc[Accessibility Agent]
        Orchestrator --> AgentDisp[Volunteer Dispatch Agent]
        Orchestrator --> AgentEmer[Emergency Dispatch Agent]
    end

    AgentVer & AgentCrowd & AgentAcc & AgentDisp & AgentEmer --> Aggregator[Aggregator Unit]
    Aggregator --> Critique[Critique & Safety validation]
    Critique -->|Passed Check| DB_Write[(Firestore State Update)]
```

### Google Cloud Ecosystem Pipeline
```mermaid
flowchart LR
    Scheduler[Cloud Scheduler] -->|1-Min Health Check| Tasks[Cloud Tasks Queue]
    Tasks -->|Throttled HTTP POST| Run[Cloud Run App Router]
    Run -->|JSON Ingestion| FS[(Cloud Firestore)]
    FS -->|Firestore Trigger| Vertex[Vertex AI Reasoning Engine]
    Vertex -->|Structured JSON Output| FS
    Run --->|Structured Logging| Logging[Cloud Logging]
    FS -->|BigQuery Stream| BQ[(BigQuery Analytics)]
    BQ --> Looker[Looker Studio Dashboards]
```

---

## 4. SWAPPING SIMULATOR TO LIVE FIRESTORE
The database layer is decoupled using the **Repository Pattern**:
* The Next.js API Route Handlers only interface with the abstract `db` instance from `@/lib/database/db`.
* Swapping from the local `.node/db_sim.json` file simulator to a live Google Cloud Firestore collection is done dynamically by adding your `GOOGLE_APPLICATION_CREDENTIALS` or `FIREBASE_CONFIG` keys to your env config. The registry will auto-swap the adapter at runtime with zero application code changes.

---

## 5. Folder Architecture
```
/src
├── app/                        # Next.js Pages & API Endpoints
│   ├── api/
│   │   ├── incidents/          # List incidents & commander approvals
│   │   ├── ingest/             # Telemetry ingress webhook
│   │   └── volunteers/         # Volunteer task resolutions
│   └── page.tsx                # Unified Console layout
├── features/
│   └── dashboard/
│       └── components/         # CommandCenter, Map, PWA Sim, Header
├── lib/
│   ├── database/               # Types, Interfaces, Sim & Live Adapters
│   ├── gemini/                 # Multi-agent reasoning pipeline
│   └── utils.ts                # Tailwind style class merger
```

---

## 6. Judging Rubric Mapping

| Evaluation Category | Implementation details |
| :--- | :--- |
| **Code Quality** | Strict TypeScript (zero `any`), Clean Repository Pattern abstractions, feature boundaries respected, and strict enforcement of **< 250 lines per file**. |
| **Security** | Ingress HMAC signature headers, strict schema validation (Zod), XSS and CSP Headers, and signed immutable audit log registries. |
| **Efficiency** | Lightweight canvas renderers for map nodes, static page pre-rendering, and local Firestore cache adapters for network dropping resilience. |
| **Testing** | Modular structure allows isolated testing of API contracts, database adapter queries, and AI prompt validation outputs. |
| **Accessibility** | Built to WCAG 2.2 AA guidelines: supports high-contrast CSS overrides, text-zooming configurations, and prefers-reduced-motion triggers. |
| **Explainable AI** | Structured Decision summaries explicitly display **Evidence $\rightarrow$ Constraints $\rightarrow$ Trade-offs $\rightarrow$ Decision $\rightarrow$ Impact** rather than internal chain-of-thought traces. |
