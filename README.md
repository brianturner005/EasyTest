# EasyTest

A standalone, low-code/no-code visual web UI testing tool. Non-technical users assemble test flows by dragging predefined steps (navigate, click, fill, assert, etc.) onto a canvas. Flows run against a real headless browser via Playwright and produce pass/fail results with a step-by-step screenshot timeline — no code required.

EasyTest is a separate project from ApexTrack, focused purely on visual test building and execution.

## Features

- **Visual flow builder** — drag steps from a palette onto a [React Flow](https://reactflow.dev/) canvas; steps auto-connect in sequence
- **Property panel** — edit each step's parameters (selector, value, URL, timeout) without touching code
- **Selector tester** — check whether a CSS selector resolves on a target page before saving, with a live preview screenshot
- **Real browser execution** — flows run against headless Chromium via Playwright, with built-in auto-waiting for less flaky tests
- **Pass/fail results with screenshots** — every step captures a screenshot (also on failure), shown in a timeline alongside status, duration, and error messages
- **Run history** — every run is persisted and browsable per flow
- **Persistent storage** — flows and run history are stored in SQLite

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18 + TypeScript + Vite |
| Visual canvas | React Flow (`@xyflow/react`) |
| Backend | Node.js + Express + TypeScript |
| Test execution | Playwright (Chromium, headless) |
| Storage | SQLite via `better-sqlite3` |
| Shared types | TypeScript package shared by frontend and backend |
| Workspace | npm workspaces (monorepo) |

Playwright was chosen over Selenium for built-in auto-waiting (less flaky generated steps), no driver-binary management, and native screenshot/video/trace capture. The executor sits behind a small `Executor` interface (`apps/server/src/executor/executor.ts`) so an alternative executor (e.g. Selenium-based) could be added later without touching the schema or UI.

## Project Structure

```
EasyTest/
├── apps/
│   ├── web/                  # React frontend (Vite)
│   │   └── src/
│   │       ├── api.ts            # Typed fetch client for the backend API
│   │       ├── App.tsx           # Routes: flow list, builder, results
│   │       ├── pages/
│   │       │   ├── FlowListPage.tsx   # Create/rename/delete flows
│   │       │   ├── BuilderPage.tsx    # Visual step editor
│   │       │   └── ResultsPage.tsx    # Run history + step timeline
│   │       └── components/
│   │           ├── StepPalette.tsx    # Draggable step types
│   │           ├── FlowCanvas.tsx     # React Flow canvas
│   │           ├── StepNode.tsx       # Canvas node for a step
│   │           └── PropertyPanel.tsx  # Edit step params + selector tester
│   │
│   └── server/                # Express backend
│       ├── fixtures/form.html     # Static HTML page for executor tests/smoke testing
│       ├── screenshots/           # Per-run, per-step screenshots (served at /screenshots)
│       ├── data/                  # SQLite database file (gitignored, created at runtime)
│       └── src/
│           ├── index.ts               # Express app entry point
│           ├── db/
│           │   ├── database.ts        # SQLite connection + schema
│           │   ├── flowsRepo.ts        # Flow CRUD
│           │   └── runsRepo.ts         # Run result persistence
│           ├── executor/
│           │   ├── executor.ts         # Maps TestStep -> Playwright actions
│           │   ├── executor.test.ts    # Unit tests covering every step type
│           │   └── selectorTester.ts   # "Test Selector" backend check
│           └── routes/
│               ├── flows.ts            # /flows CRUD + /flows/:id/run
│               ├── runs.ts             # /runs/:flowId run history
│               └── selector.ts         # /test-selector
│
├── packages/
│   └── shared/             # Shared TypeScript types and step definitions
│       └── src/
│           ├── types.ts            # TestFlow, TestStep, RunResult, etc.
│           └── stepDefinitions.ts  # STEP_DEFINITIONS metadata for the UI
│
├── PLAN.md      # Original architecture/build plan
├── ROADMAP.md   # Phase status and future plans
└── package.json # Workspace root
```

## Data Model

Defined in `packages/shared/src/types.ts` and shared by both frontend and backend:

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
  steps: TestStep[];     // linear sequence
  createdAt: string;
  updatedAt: string;
}

interface RunResult {
  id: string;
  flowId: string;
  startedAt: string;
  finishedAt: string;
  status: "passed" | "failed";
  steps: {
    stepId: string;
    type: StepType;
    status: "passed" | "failed" | "skipped";
    durationMs: number;
    error?: string;
    screenshotPath?: string;
  }[];
}
```

Each `StepType` also has a `StepDefinition` in `packages/shared/src/stepDefinitions.ts` describing its label, description, and editable fields — this drives both the palette and the property panel, so adding a new step type mostly means adding one entry here plus a case in the executor.

## Prerequisites

- Node.js 18+
- npm 10+

## Setup & Installation

```bash
# from the repo root
npm install

# download the Chromium browser binary used by Playwright
npx playwright install chromium
```

> **Note:** `npx playwright install` downloads a browser binary (~100+ MB) from Playwright's CDN. If you're behind a restrictive network/proxy and the download fails, you may need to set `PLAYWRIGHT_BROWSERS_PATH` to a directory with a pre-downloaded Chromium build, or run the install step on a machine with unrestricted network access and copy the cache directory over.

## Development

Run both the frontend and backend together:

```bash
npm run dev
```

- **Backend API**: http://localhost:4000
- **Frontend**: http://localhost:5173 (Vite dev server proxies `/flows`, `/runs`, `/test-selector`, and `/screenshots` to the backend — see `apps/web/vite.config.ts`)

To run them individually:

```bash
npm run dev -w apps/server   # tsx watch — Express API on :4000
npm run dev -w apps/web      # Vite dev server on :5173
```

## Building a Test Flow

1. Open http://localhost:5173 and create a new test flow from the home page.
2. You'll land on the **Builder** page. Drag steps from the left palette onto the canvas — they're added to the end of the sequence and auto-connected with edges showing execution order.
3. Click a step on the canvas to open its **Properties** panel on the right and fill in its parameters:
   - `navigate` → URL
   - `click` / `hover` / `waitForSelector` / `assertVisible` → CSS selector (+ optional timeout for `waitForSelector`)
   - `fill` / `selectOption` → CSS selector + value
   - `assertText` → CSS selector + expected text
   - `assertUrl` → expected URL
   - `screenshot` → no parameters
4. For any step with a selector, use **Test Selector**: enter the page URL and click the button to check whether the selector matches an element, with a count and preview screenshot.
5. Reorder steps with the ↑ / ↓ buttons on each node, or remove a step with ✕.
6. Click **Save** to persist the flow, or **Save & Run** to save and immediately execute it (navigates to the Results page).
7. On the **Results** page, click **Run Now** to re-run, and browse **Run History** on the left. Selecting a run shows a step-by-step timeline with pass/fail/skipped status, duration, error message (if any), and a screenshot taken after each step.

## Step Types

| Step | Description | Playwright action |
| --- | --- | --- |
| `navigate` | Go to a URL | `page.goto(url)` |
| `click` | Click an element | `page.click(selector)` |
| `fill` | Type text into a field | `page.fill(selector, value)` |
| `selectOption` | Choose an option in a `<select>` | `page.selectOption(selector, value)` |
| `hover` | Hover over an element | `page.hover(selector)` |
| `waitForSelector` | Wait until an element appears | `page.waitForSelector(selector, { timeout })` |
| `assertText` | Check that an element has the expected text | compares `locator.textContent()` to `value` |
| `assertVisible` | Check that an element is visible | `locator.waitFor({ state: "visible" })` |
| `assertUrl` | Check the current page URL | compares `page.url()` to `value` |
| `screenshot` | Capture a screenshot of the page | `page.screenshot()` |

A screenshot is captured automatically after **every** step (and on failure) and saved under `apps/server/screenshots/`, served at `/screenshots/<filename>`. If a step fails, all remaining steps are marked `skipped` and the run is marked `failed`.

## Backend API

All endpoints are served from the Express app (`apps/server/src/index.ts`), default port `4000`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/flows` | List all test flows (most recently updated first) |
| `POST` | `/flows` | Create a flow — body: `{ name: string, steps?: TestStep[] }` |
| `GET` | `/flows/:id` | Get a single flow |
| `PUT` | `/flows/:id` | Update a flow's name/steps — body: `{ name: string, steps: TestStep[] }` |
| `DELETE` | `/flows/:id` | Delete a flow (204 on success) |
| `POST` | `/flows/:id/run` | Execute the flow with Playwright; persists and returns a `RunResult` |
| `GET` | `/flows/:id/runs` | Run history for a flow |
| `GET` | `/runs/:flowId` | Same as above (alternate path) |
| `POST` | `/test-selector` | Check a selector against a page — body: `{ url: string, selector: string }`, returns `{ found, count, screenshot?, error? }` |
| `GET` | `/screenshots/:filename` | Static screenshot files |
| `GET` | `/health` | Health check — `{ status: "ok" }` |

## Data Storage

- **Flows & run history**: SQLite database at `apps/server/data/easytest.sqlite` (created automatically on first run, gitignored)
- **Screenshots**: PNG files at `apps/server/screenshots/<runId>_<stepId>.png` (gitignored)

Both directories are created automatically if they don't exist. Deleting `apps/server/data/` resets all flows and run history.

## Testing

The Playwright executor is unit-tested against a static HTML fixture (`apps/server/fixtures/form.html`) that exercises **every step type** — navigation, form filling, option selection, hovering, waiting, all three assertion types, and screenshots — plus a failure case that verifies remaining steps are skipped correctly.

```bash
npm run test -w apps/server
```

## Building for Production

```bash
npm run build
```

This builds `packages/shared` (tsup, dual CJS/ESM), then `apps/server` (tsc → `dist/`), then `apps/web` (tsc + vite → `dist/`). To run the built server: `npm run start -w apps/server`. The built frontend in `apps/web/dist` can be served by any static file host; point it at a deployed instance of the backend (update the proxy/base URL accordingly for non-dev setups).

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for what's implemented so far and what's planned next.
