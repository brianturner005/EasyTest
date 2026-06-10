# Plan: Low-Code/No-Code Software Testing App ("EasyTest")

## Context

The user wants to build a standalone, general-purpose low-code/no-code web UI testing tool, named **EasyTest** — separate from ApexTrack. The goal is a visual "drag-and-drop" test builder where non-technical users assemble test flows from predefined steps (navigate, click, fill, assert, etc.), which run against real browsers and produce pass/fail results with screenshots, without writing code.

## Setup Steps

1. Create a new **private** GitHub repo named `EasyTest` (under the same account/org as ApexTrack, i.e. `brianturner005`).
2. Clone/initialize it locally and save this plan into the repo as `PLAN.md` (at the repo root) so it's preserved for reference during the build.
3. Scaffold the project per the architecture below, commit, and push to `EasyTest` (main branch).

## Tech Stack

- **Frontend**: React + TypeScript + Vite, **React Flow** (`@xyflow/react`) for the visual canvas
- **Backend**: Node.js + Express + TypeScript
- **Test execution**: **Playwright** (chromium headless) — chosen over Selenium for built-in auto-waiting (less flaky generated steps), no driver-binary management, and native screenshot/video/trace capture. The runner will be written behind a small executor interface so a Selenium-based executor could be added later without touching the schema or UI.
- **Storage**: SQLite (via `better-sqlite3` or Prisma) for projects, test flows, and run history
- **Workspace**: npm workspaces monorepo

## Project Structure

```
test-builder/
├── apps/
│   ├── web/          # React frontend (Vite)
│   └── server/       # Express backend
├── packages/
│   └── shared/       # Shared TypeScript types: TestFlow, Step schemas
├── package.json       # workspace root
└── README.md
```

## Core Data Model (packages/shared)

```ts
type StepType =
  | "navigate" | "click" | "fill" | "selectOption" | "hover"
  | "waitForSelector" | "assertText" | "assertVisible" | "assertUrl" | "screenshot";

interface TestStep {
  id: string;
  type: StepType;
  params: Record<string, string>; // e.g. { selector, value, url, timeout }
}

interface TestFlow {
  id: string;
  name: string;
  steps: TestStep[]; // linear sequence for MVP
}

interface RunResult {
  flowId: string;
  startedAt: string;
  finishedAt: string;
  status: "passed" | "failed";
  steps: { stepId: string; status: "passed" | "failed" | "skipped"; durationMs: number; error?: string; screenshotPath?: string }[];
}
```

## Backend (apps/server)

- REST API:
  - `GET/POST/DELETE /flows` — CRUD for test flows (stored as JSON in SQLite)
  - `POST /flows/:id/run` — triggers execution, returns `RunResult`
  - `GET /runs/:flowId` — run history
- **Executor**: maps each `TestStep` to a Playwright action against a headless `page`:
  - navigate → `page.goto(url)`
  - click → `page.click(selector)`
  - fill → `page.fill(selector, value)`
  - waitForSelector → `page.waitForSelector(selector, { timeout })`
  - assertText → `expect(locator).toHaveText(value)`
  - assertVisible → `expect(locator).toBeVisible()`
  - assertUrl → `expect(page).toHaveURL(value)`
  - screenshot → `page.screenshot()` saved to disk, path stored in result
  - Captures a screenshot after every step (and on failure) for the results viewer.

## Frontend (apps/web)

- **Flow list page**: create/rename/delete test flows
- **Builder page**:
  - Step palette (sidebar) with draggable step types
  - React Flow canvas — drag steps onto canvas, auto-connect in sequence
  - Property panel — edit selected step's params (selector, value, url, timeout)
  - "Test Selector" helper — quick backend check that a selector resolves on the target page (returns found/not-found + small preview screenshot)
  - Save button → persists `TestFlow` JSON via API
- **Run & Results view**:
  - Run button triggers `/flows/:id/run`
  - Step-by-step timeline showing pass/fail/skip, duration, error message, and screenshot per step
  - Run history list per flow

## Implementation Phases

1. **Scaffold**: npm workspace root, `apps/web` (Vite React+TS), `apps/server` (Express+TS), `packages/shared` (types). Basic dev scripts (`npm run dev` runs both concurrently).
2. **Backend core**: SQLite setup, `TestFlow` CRUD API, Playwright executor service, `RunResult` storage, run endpoint.
3. **Frontend builder**: React Flow canvas + step palette + property panel; flow list/management pages.
4. **Wire-up**: connect frontend to backend (save/load/run), build results viewer with screenshots and run history.
5. **Polish**: error handling for invalid selectors/timeouts, README with setup/run instructions, one example flow (against a local fixture HTML page) for smoke testing.

## Verification

- Backend: unit test the executor against a local static HTML fixture page covering each step type (navigate, click, fill, assertions, screenshot).
- Frontend: run dev server, build a sample flow visually (e.g., navigate to fixture page, fill a form, click submit, assert success text), save it, run it, and confirm the results view shows correct pass/fail + screenshots.
- End-to-end smoke test: one complete flow created and executed through the UI without manual code edits.
