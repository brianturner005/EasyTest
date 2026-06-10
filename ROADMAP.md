# EasyTest Roadmap

This tracks the build plan from [PLAN.md](./PLAN.md), what's been completed, and what's planned next.

## Status Overview

| Phase | Status |
| --- | --- |
| 1. Scaffold | ✅ Done |
| 2. Backend core | ✅ Done |
| 3. Frontend builder | ✅ Done |
| 4. Wire-up (frontend ↔ backend) | ✅ Done |
| 5. Polish & verification | ✅ Done (MVP) |
| 6+ Future enhancements | 📋 Planned |

## Phase 1 — Scaffold ✅

- [x] npm workspaces monorepo (`apps/web`, `apps/server`, `packages/shared`)
- [x] Vite + React + TypeScript frontend
- [x] Express + TypeScript backend
- [x] Shared `TestStep` / `TestFlow` / `RunResult` types and `STEP_DEFINITIONS` metadata
- [x] `npm run dev` runs frontend and backend concurrently

## Phase 2 — Backend Core ✅

- [x] SQLite storage (`better-sqlite3`) for flows and run history
- [x] Flow CRUD API (`GET/POST/PUT/DELETE /flows`)
- [x] Playwright executor mapping all 10 step types to browser actions
- [x] Per-step screenshot capture (every step + on failure)
- [x] Run endpoint (`POST /flows/:id/run`) persisting `RunResult`
- [x] Run history endpoints (`GET /flows/:id/runs`, `GET /runs/:flowId`)
- [x] "Test Selector" backend helper (`POST /test-selector`) with preview screenshot

## Phase 3 — Frontend Builder ✅

- [x] Flow list page (create / rename / delete)
- [x] React Flow canvas with draggable step palette, auto-connected sequence
- [x] Property panel for editing step parameters
- [x] Selector tester UI integrated into the property panel
- [x] Step reordering (move up/down) and deletion from the canvas

## Phase 4 — Wire-up ✅

- [x] Save/load flows via API
- [x] Run flows from the builder ("Save & Run") and results page ("Run Now")
- [x] Results viewer: step timeline with status, duration, error, and screenshot
- [x] Run history list per flow

## Phase 5 — Polish & Verification ✅

- [x] Executor unit tests against an HTML fixture covering every step type, including a failure/skip path
- [x] README with setup, architecture, API reference, and usage walkthrough
- [x] End-to-end smoke test (flow created and executed via the API against the fixture page, screenshots verified)
- [x] Basic error handling: missing required params, selector/assertion failures surface as step errors; remaining steps marked `skipped`

## Phase 6 — Planned Enhancements 📋

Roughly ordered by expected value; not yet scheduled.

### Test authoring
- [ ] Drag-to-reorder steps directly on the canvas (currently up/down buttons)
- [ ] Duplicate / copy-paste steps and whole flows
- [ ] Conditional steps / branching (if-visible, try/catch-style "soft" steps)
- [ ] Variables and data-driven runs (parameterize a flow with multiple input sets)
- [ ] Reusable sub-flows / step groups
- [ ] Additional step types: `assertCount`, `pressKey`, `setViewportSize`, `waitForNavigation`, file upload

### Execution & reporting
- [ ] Run flows on a schedule (cron) and on-demand via CI
- [ ] Parallel execution of multiple flows
- [ ] Multi-browser support (Firefox, WebKit) and mobile device emulation presets
- [ ] Video recording and Playwright trace capture per run
- [ ] Visual regression: diff screenshots against a baseline
- [ ] Export run results as PDF/HTML report

### Project & collaboration
- [ ] Projects/folders to organize flows
- [ ] Multi-user auth and per-project permissions
- [ ] Import/export flows as JSON for version control or sharing
- [ ] Tagging and filtering flows (smoke, regression, etc.)

### Platform
- [ ] Dockerfile / docker-compose for one-command deployment
- [ ] Swap SQLite for Postgres for multi-instance deployments
- [ ] Pluggable executor interface: add a Selenium-based executor alongside Playwright
- [ ] CI pipeline (lint, typecheck, executor tests) on pull requests

## Verification Checklist (current)

- [x] Backend: unit tests for the executor against a local static HTML fixture covering each step type
- [x] Frontend: dev server runs; a sample flow (navigate → fill → click → assertText → screenshot) can be built, saved, and run via the UI
- [x] End-to-end: one complete flow created and executed without manual code edits
