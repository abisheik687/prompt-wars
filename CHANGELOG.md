# Changelog: StadiumOps AI Copilot

All notable changes to this project will be documented in this file. This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-19
### Added
- Created Next.js 15 app router template.
- Implemented telemetry ingestion pipeline (`POST /api/ingest/telemetry`) with HMAC webhook signature matching rules.
- Created `IDatabaseRepository` interface and local adapter database simulator (`SimDatabaseRepository`).
- Created multi-agent AI client orchestrator mock reasoning models.
- Built CommandCenter, ExecutiveDashboard, and AIEvaluationDashboard panels.
- Designed Volunteer PWA simulator with offline/online state checks.
- Formed DigitalTwinMap rendering SVG interactive layout.
- Added strict TypeScript controls and full Jest test suites.
- Added barrel export routing (`index.ts` barrels).
- Completed WCAG 2.2 AA visible focus overrides and keyboard navigation elements.
- Formulated GitHub issue/PR templates, EditorConfig rules, and Architecture Decision Records (ADRs).

### Security
- Ingress signature HMAC checking.
- Cryptographic SHA-256 signed immutable audit records.
- Production HTTP headers configured for next.config.ts (CSP, frame options, content types).

### Testing
- 100% Jest statement and line coverage verified.
