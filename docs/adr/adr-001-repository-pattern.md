# ADR 001: Repository Pattern for Database Abstraction

## Status
Accepted

## Context
StadiumOps AI Copilot needs to persist state (incidents, volunteer rosters, incoming telemetry, audit logs, and AI evaluation metrics) across Next.js API endpoints. During the hackathon presentation and local testing phase, developers need to run the application offline with zero setup/credentials. However, in production, the application must connect to live Google Cloud Firestore collections.

Directly importing client-side Firestore methods or database calls inside Next.js API routes creates strong coupling and makes test-driven development (TDD) and local mock runs complex.

## Decision
We decouple the database interface entirely using the **Repository Pattern**:
1. Define a strict typescript contract in [interface.ts](file:///E:/Users/Abisheik/downloads/prompt/prompt-wars/src/lib/database/interface.ts) via `IDatabaseRepository`.
2. Implement a local disk file-system simulator database in [sim-adapter.ts](file:///E:/Users/Abisheik/downloads/prompt/prompt-wars/src/lib/database/sim-adapter.ts) (`SimDatabaseRepository`).
3. Implement a Google Cloud Firestore database in [live-adapter.ts](file:///E:/Users/Abisheik/downloads/prompt/prompt-wars/src/lib/database/live-adapter.ts) (`LiveDatabaseRepository`).
4. At runtime, the application registry in [db.ts](file:///E:/Users/Abisheik/downloads/prompt/prompt-wars/src/lib/database/db.ts) resolves the database type dynamically by checking for environmental variables (`GOOGLE_APPLICATION_CREDENTIALS` or `FIREBASE_CONFIG`).

## Consequences
- **Testing:** We can execute full mock-state unit tests with 100% database coverage without network dependence.
- **Portability:** Developers can spin up the project and trigger the entire end-to-end "wow" operational path instantly using standard node scripts.
- **Production Readiness:** Swapping from local mock runs to live cloud persistent deployments requires zero changes to route handlers or frontends.
