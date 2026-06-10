# EasyTest

A low-code/no-code visual web UI testing tool. Build test flows by dragging steps onto a canvas, then run them against real browsers (via Playwright) to get pass/fail results with screenshots — no code required.

## Project Structure

```
apps/
├── web/          # React + TypeScript + Vite frontend (React Flow builder UI)
└── server/       # Express + TypeScript backend (SQLite storage, Playwright executor)
packages/
└── shared/       # Shared TypeScript types and step definitions
```

## Prerequisites

- Node.js 18+
- npm 10+

## Setup

```bash
npm install
npx playwright install chromium
```

## Development

Run both the frontend and backend together:

```bash
npm run dev
```

- Backend API: http://localhost:4000
- Frontend: http://localhost:5173 (proxies API requests to the backend)

## Building a Test Flow

1. Open http://localhost:5173 and create a new test flow.
2. Drag steps from the left palette onto the canvas (navigate, click, fill, assertions, screenshot, etc.).
3. Click a step to edit its parameters (selector, value, URL, timeout) in the right-hand panel.
4. Use **Test Selector** to verify a CSS selector resolves on a target page before saving.
5. Click **Save**, then **Save & Run** (or go to the Results page and click **Run Now**) to execute the flow.
6. View the step-by-step timeline with pass/fail status, durations, error messages, and screenshots.

## Step Types

| Step | Description |
| --- | --- |
| `navigate` | Go to a URL |
| `click` | Click an element |
| `fill` | Type text into a field |
| `selectOption` | Choose an option in a `<select>` |
| `hover` | Hover over an element |
| `waitForSelector` | Wait until an element appears |
| `assertText` | Check that an element has the expected text |
| `assertVisible` | Check that an element is visible |
| `assertUrl` | Check the current page URL |
| `screenshot` | Capture a screenshot of the page |

A screenshot is captured automatically after every step (and on failure) for the results viewer.

## Backend API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/flows` | List all test flows |
| `POST` | `/flows` | Create a flow `{ name, steps }` |
| `GET` | `/flows/:id` | Get a flow |
| `PUT` | `/flows/:id` | Update a flow's name/steps |
| `DELETE` | `/flows/:id` | Delete a flow |
| `POST` | `/flows/:id/run` | Run a flow, returns a `RunResult` |
| `GET` | `/flows/:id/runs` or `/runs/:flowId` | Run history for a flow |
| `POST` | `/test-selector` | Check if a selector resolves on a page `{ url, selector }` |

## Testing

The executor is unit-tested against a static HTML fixture (`apps/server/fixtures/form.html`) covering every step type:

```bash
npm run test -w apps/server
```

## Building for Production

```bash
npm run build
```
