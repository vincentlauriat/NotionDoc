
# Architecture Decision Document

- Local persistence files (`data/config.json`, `data/sync-state.json`, `data/tokens.json`) are operationally critical
- Clarify resilience strategy for Notion API failures and rate limits
- **Behavior divergence risk:** CLI and desktop can drift if they bypass `src/core`

### Selected Starter: Brownfield Continuation (Existing Repository)


## Core Architectural Decisions

- **Storage model:** Continue `data/config.json`, `data/sync-state.json`, `data/tokens.json` for MVP operational simplicity.
- **Consistency rule:** `sync-state` remains keyed by `{projectName}::{relativePath}` across all adapters.
- **Auth boundary:** All token resolution and auth status come from `AuthService`; adapters do not implement custom auth logic.
- **Desktop secret handling:** Target OS keychain-backed secure token storage when Tauri adapter is finalized.
- **Error model:** Core returns typed domain errors with actionable hints, mapped to CLI/UI presentation layers.
- **Safety mode:** `dry-run` semantics remain identical across CLI and desktop paths.
- **Boundary rule:** UI components never call Notion API directly; they invoke core through adapter bridge.
- **State flow:** Desktop sync lifecycle is event-driven through a fixed event contract.
- **CI baseline:** lint/build/test core + CLI build + desktop build in one pipeline.
- **Observability baseline:** Structured logs with `runId`, `project`, `file`, `phase`, `outcome`.

### Decision Impact Analysis


**Implementation Sequence:**

1. Harden core boundaries and error contracts.
2. Add schema validation/migrations for local data files.
3. Add retry/backoff and rate-limit handling in shared Notion path.
4. Wire desktop adapter to core with standardized progress events.
5. Finalize CI/release observability and macOS packaging flow.

**Cross-Component Dependencies:**

- Error contract impacts CLI formatting and desktop notifications simultaneously.
- AuthService policy impacts both command handlers and desktop auth views.
- Retry/backoff behavior affects sync UX and operational reliability metrics.
- Data schema versioning affects config tooling, status reporting, and migration safety.

## Implementation Patterns & Consistency Rules


### Pattern Categories Defined


**Critical Conflict Points Identified:** 10 areas where AI agents could make different choices.


### Naming Patterns


**Database Naming Conventions:**

- Persisted JSON fields use `camelCase` (`schemaVersion`, `lastSyncedAt`).
- Sync-state keys remain `{projectName}::{relativePath}`.
- No local aliases for core domain fields (`projectName` stays `projectName`).

**API Naming Conventions:**

- CLI commands/options use `kebab-case` (`dry-run`, `auth-status`).
- Core request/response payload fields use `camelCase`.
- Desktop event names use stable `snake_case` (`sync_progress`, `sync_done`, `sync_error`).

**Code Naming Conventions:**

- Types/interfaces/classes use `PascalCase`.
- Functions/variables/properties use `camelCase`.
- Service files use `PascalCase` (`AuthService.ts`, `SyncService.ts`).

### Structure Patterns


**Project Organization:**

- `src/core` contains business logic only.
- `src/cli` contains terminal adapter/presentation only.
- `apps/desktop` contains UI and adapter bridge only.

**File Structure Patterns:**

- Shared contracts live in `src/core/types.ts` (or adjacent typed modules).
- Shared error taxonomy lives in one central error module.
- Structured logging goes through one shared logger utility.

### Format Patterns


**API Response Formats:**

- Success returns typed objects, never free-form strings.
- Error shape is `{ code, message, actionableHint, context? }`.
- Date/time values are ISO-8601 UTC strings.

**Data Exchange Formats:**

- Internal JSON uses `camelCase`.
- Booleans are native `true/false`.
- `null` is used only when semantically required.

### Communication Patterns


**Event System Patterns:**

- `sync_progress`: `{ runId, projectName, file, index, total, phase }`
- `sync_done`: `{ runId, projectName, summary }`
- `sync_error`: `{ runId, projectName, code, message, actionableHint }`
- No undocumented event names are introduced by individual agents.

**State Management Patterns:**

- UI state updates are immutable.
- Sync source-of-truth is core event stream, not inferred UI state.
- `runId` is mandatory for correlation across logs, progress, and result.

### Process Patterns


**Error Handling Patterns:**

- Retry/backoff logic exists only in core Notion integration layer.
- CLI/UI adapters render errors but do not decide retry policy.
- User-facing errors always include an actionable hint.

**Loading State Patterns:**

- Standard lifecycle states: `idle | running | succeeded | failed`.
- One active sync run per project at a time.
- Every run terminates with either `sync_done` or `sync_error`.

### Enforcement Guidelines


**All AI Agents MUST:**

- Respect the `src/core` boundary and avoid direct Notion access from UI/CLI.
- Use the shared error/event contract without local variants.
- Follow naming/format patterns exactly for new code.

**Pattern Enforcement:**

- Enforce by PR review + contract tests for error/event shapes.
- Document exceptions in architecture decision updates.
- Update patterns only through explicit architecture changes.

### Pattern Examples


**Good Examples:**

- `SyncService.run({ projectName, dryRun: true, force: false })`
- `sync_error` payload includes `actionableHint` suitable for UI and CLI output.

**Anti-Patterns:**

- Calling `@notionhq/client` directly from React components.
- Throwing untyped string errors (`throw "failed"`).
- Introducing ad hoc events (`progressUpdate2`) outside the agreed contract.

## Project Structure & Boundaries


### Complete Project Directory Structure


```vb.net
NotionDoc/
├── README.md
├── README.en.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── .github/
│   └── workflows/
├── _bmad/
├── _bmad-output/
│   └── planning-artifacts/
├── docs/
│   ├── architecture.md
│   ├── configuration.md
│   ├── troubleshooting.md
│   ├── macos-app-plan.md
│   └── en/
│       ├── architecture.md
│       ├── configuration.md
│       └── troubleshooting.md
├── data/
│   ├── config.json
│   ├── sync-state.json
│   └── tokens.json
├── src/
│   ├── index.ts
│   ├── core/
│   │   ├── index.ts
│   │   ├── types.ts
│   │   └── services/
│   │       ├── AuthService.ts
│   │       ├── ProjectConfigService.ts
│   │       ├── StatusService.ts
│   │       └── SyncService.ts
│   ├── cli/
│   │   ├── program.ts
│   │   └── commands/
│   │       ├── auth.ts
│   │       ├── config.ts
│   │       ├── status.ts
│   │       └── sync.ts
│   ├── auth/
│   │   ├── NotionAuth.ts
│   │   ├── OAuthServer.ts
│   │   └── TokenStore.ts
│   ├── config/
│   │   ├── ConfigManager.ts
│   │   ├── paths.ts
│   │   └── types.ts
│   ├── notion/
│   │   ├── NotionClient.ts
│   │   └── PageCreator.ts
│   ├── sync/
│   │   ├── FileScanner.ts
│   │   ├── FileProcessor.ts
│   │   ├── SyncEngine.ts
│   │   └── SyncTracker.ts
│   ├── converters/
│   │   ├── MarkdownConverter.ts
│   │   ├── TextConverter.ts
│   │   └── JsonConverter.ts
│   └── utils/
│       ├── errors.ts
│       ├── hash.ts
│       └── logger.ts
├── apps/
│   └── desktop/
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── index.html
│       ├── server.mjs
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── styles.css
│           ├── types.ts
│           └── lib/
│               ├── httpApi.ts
│               ├── mockApi.ts
│               └── promptParser.ts
└── dist/
```


### Architectural Boundaries


**API Boundaries:**

- Notion API access only through shared service path (`src/notion/*` called from core).
- CLI and desktop adapters never call Notion directly.

**Component Boundaries:**

- `src/core/*`: business orchestration and contracts.
- `src/cli/*`: terminal interaction adapter.
- `apps/desktop/src/*`: UI and adapter bridge.

**Service Boundaries:**

- `AuthService`: token resolution/auth status.
- `ProjectConfigService`: project config operations.
- `StatusService`: sync status/state queries.
- `SyncService`: sync execution orchestration.

**Data Boundaries:**

- Local runtime data limited to `data/*.json`.
- Schema/version validation enforced at core service boundaries.

### Requirements to Structure Mapping


**Feature/Epic Mapping:**

- Authentication: `src/auth/*`, `src/core/services/AuthService.ts`, `src/cli/commands/auth.ts`, desktop auth UI adapter.
- Project configuration: `src/config/*`, `src/core/services/ProjectConfigService.ts`, `src/cli/commands/config.ts`.
- Synchronization: `src/sync/*`, `src/notion/*`, `src/core/services/SyncService.ts`, `src/cli/commands/sync.ts`.
- Status/observability: `src/sync/SyncTracker.ts`, `src/core/services/StatusService.ts`, `src/cli/commands/status.ts`, `src/utils/logger.ts`.
- Prompt mode desktop: `apps/desktop/src/lib/promptParser.ts` + desktop-core adapter path.

**Cross-Cutting Concerns:**

- Error contract in shared error module.
- Structured logging with `runId` correlation.
- Hash-based delta consistency in `src/utils/hash.ts` + sync layer.

### Integration Points


**Internal Communication:**

- CLI command -> core service -> sync/notion/config/auth modules.
- Desktop UI -> adapter layer -> core service contracts.

**External Integrations:**

- Notion public API.
- OAuth local callback flow.

**Data Flow:**

- Local files -> scan -> convert -> Notion create/update -> sync-state update -> status reporting.

### File Organization Patterns


**Configuration Files:**

- Runtime configuration/state/secrets in `data/`.
- Build/tooling configuration in project root and `apps/desktop/`.

**Source Organization:**

- Technical domains separated (`auth`, `sync`, `notion`, `converters`).
- Shared business facade in `src/core/services`.

**Test Organization (target):**

- `tests/unit/core/*`, `tests/unit/sync/*`, `tests/integration/notion/*`, `apps/desktop/tests/*`.

**Asset Organization:**

- Desktop UI assets under `apps/desktop/src` (future `public/` as needed).

### Development Workflow Integration


**Development Server Structure:**

- CLI development from repository root.
- Desktop development from `apps/desktop`.

**Build Process Structure:**

- Root TypeScript build outputs CLI/core to `dist/`.
- Desktop build uses Vite in its own workspace.

**Deployment Structure:**

- CLI distributed as Node package/binary entry.
- Desktop distributed as macOS app package with signing/notarization pipeline.

## Architecture Validation Results


### Coherence Validation


**Decision Compatibility:**Chosen technologies and boundaries are compatible for a brownfield TypeScript architecture with shared core and dual interface adapters.


**Pattern Consistency:**Implementation patterns (naming, format, event/error contracts) are aligned with architectural decisions and enforce cross-agent consistency.


**Structure Alignment:**Project structure supports all decisions with clear boundaries between business logic, adapters, and UI.


### Requirements Coverage Validation


**Feature Coverage:**Authentication, project configuration, synchronization, dry-run/force behavior, status reporting, and desktop extension are all architecturally mapped.


**Functional Requirements Coverage:**Functional requirements are supported by core services, sync/notion modules, and adapter layers.


**Non-Functional Requirements Coverage:**Reliability, observability, security handling, and maintainability are addressed through contracts, boundaries, and deployment/logging strategy.


### Implementation Readiness Validation


**Decision Completeness:**Critical and important decisions are documented with clear implementation direction.


**Structure Completeness:**Directory tree, boundaries, integration points, and mapping are sufficiently specified for implementation.


**Pattern Completeness:**Conflict-prone implementation areas are covered by explicit consistency rules and anti-pattern guidance.


### Gap Analysis Results


**Critical Gaps:** None identified.


**Important Gaps:**

- Desktop runtime bridge finalization (Tauri-native path) is not yet implemented.
- Target test structure is defined but not yet materialized in repository.
- Retry/backoff and schema migration decisions are documented but still pending implementation.

**Nice-to-Have Gaps:**

- Finer-grained standardized error code catalog.
- Expanded desktop troubleshooting runbook.

### Validation Issues Addressed

- CLI/Desktop behavior divergence risk mitigated by strict `src/core` boundary.
- Inconsistent error handling risk mitigated by shared typed error contract.
- Structural ambiguity risk mitigated by requirement-to-structure mapping.

### Architecture Completeness Checklist


**Requirements Analysis**

- [x] Project context analyzed
- [x] Constraints and risks identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**

- [x] Critical decisions documented
- [x] Technology stack specified
- [x] Integration approach defined

**Implementation Patterns**

- [x] Naming conventions established
- [x] Format and communication contracts defined
- [x] Process consistency rules documented

**Project Structure**

- [x] Complete directory structure defined
- [x] Boundaries and integration points documented
- [x] Requirements mapped to structure

### Architecture Readiness Assessment


**Overall Status:** READY FOR IMPLEMENTATION**Confidence Level:** High


**Key Strengths:**

- Strong single-engine boundary model for cross-interface parity.
- Clear requirement-to-component mapping.
- Explicit anti-conflict patterns for multi-agent implementation.

**Areas for Future Enhancement:**

- Finalize desktop runtime bridge.
- Add contract-focused automated tests.
- Plan controlled upgrades to newer major toolchain versions.

### Implementation Handoff


**AI Agent Guidelines:**

- Follow architectural boundaries and contracts exactly.
- Implement through shared core services, not adapter-local business logic.
- Apply naming/format/process rules consistently.

**First Implementation Priority:**

- Implement retry/backoff + schema validation/migrations in core, then connect desktop adapter to finalized core contracts.
